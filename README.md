# hmpps-prison-permissions-lib

[![Ministry of Justice Repository Compliance Badge](https://github-community.service.justice.gov.uk/repository-standards/api/hmpps-prison-permissions-lib/badge?style=flat)](https://github-community.service.justice.gov.uk/repository-standards/hmpps-prison-permissions-lib)
[![Test, lint & publish](https://github.com/ministryofjustice/hmpps-prison-permissions-lib/actions/workflows/pipeline.yml/badge.svg?branch=main)](https://github.com/ministryofjustice/hmpps-prison-permissions-lib/actions/workflows/pipeline.yml)
[![NPM version](https://img.shields.io/npm/v/%40ministryofjustice%2Fhmpps-prison-permissions-lib)](https://www.npmjs.com/package/@ministryofjustice/hmpps-prison-permissions-lib)

A Node.js client library to centralise the process of determining user permissions for prison services and data.

We welcome feedback on this library and README [here](https://moj.enterprise.slack.com/archives/C04JFG3QJE6)
in order to improve it.

## Table of Contents

1. [Introduction](#introduction)
2. [What checks are made?](#what-checks-are-made)
3. [Where does the data come from?](#where-does-the-data-come-from)
4. [How do I implement this library?](#how-do-i-implement-this-library)
5. [For library developers](#for-library-developers)

## Introduction

Determining whether a user has access to a particular resource (e.g. a service, or prisoner data) consists of a
number of checks and is not necessarily just determined by what roles a user has been assigned.

This permissions library aims to share the logic centrally so that all services agree on what a user should and
should not be able to access. It is used by the prisoner profile to determine if a user can access certain parts
of the prisoner's profile for example.

## What checks are made?

The permissions use a variety of checks, based on:

* The user's DPS roles
* The user's case load list (and active case load)
* The prisoner's location (which prison they are at, or whether they are transferring or out of prison)
* The prisoner's restricted patient status

## Where does the data come from?

We do not yet have a centralised permissions service, so this library requires some input data to determine
the user permissions.

We expect that the user's roles and case loads are already available at:

* `res.locals.user.userRoles`,
* `res.locals.user.caseLoads`,
* `res.locals.user.activeCaseLoad`,
* `res.locals.user.activeCaseLoadId`,

User roles are already part of the Typescript Template
project [here](https://github.com/ministryofjustice/hmpps-template-typescript/blob/main/server/middleware/setUpCurrentUser.ts#L26)
and the retrieval of case load data is available
in [hmpps-connect-dps-components](https://github.com/ministryofjustice/hmpps-connect-dps-components?tab=readme-ov-file#populating-reslocalsuser-with-the-shared-case-load-data)
middleware.

The library will retrieve data about a prisoner
from [hmpps-prisoner-search](https://github.com/ministryofjustice/hmpps-prisoner-search)
and store it at `req.middleware.prisonerData` if it is not already provided there.

## How do I implement this library?

#### 1. Install the library

```shell
npm install @ministryofjustice/hmpps-prison-permissions-lib
```

#### 2. Create the PermissionsService

The permissions service should be created just like any other of your services. It requires the following:

* `prisonerSearchConfig`: [Prisoner Search](https://github.com/ministryofjustice/hmpps-prisoner-search) configuration
  conforming to the `hmpps-typescript-lib`’s
  `ApiConfig` [interface](https://github.com/ministryofjustice/hmpps-typescript-lib/blob/main/packages/rest-client/src/main/types/ApiConfig.ts)
* `authenticationClient`: An `AuthenticationClient` instance (
  see [hmpps-typescript-lib](https://github.com/ministryofjustice/hmpps-typescript-lib/blob/main/packages/auth-clients/src/main/AuthenticationClient.ts))
  in order to make authorized client credentials calls to Prisoner Search.
* `logger`: Bunyan logger for logging permissions events. Defaults to using `console`.
* `telemetryClient`: Optional but recommended. Instead of just logging permissions events, this provides richer metadata
  to a telemetry provider. Provide a client satisfying the `TelemetryClient` interface that this library exports (requires only a `trackEvent` method).
  Compatible with `@ministryofjustice/hmpps-azure-telemetry` as-is. Compatible with `applicationinsights` if a wrapper is made to match the interface.
* `readOnly`: Optional boolean (defaults to false) which, if set to true, will only grant read permissions.

e.g.

```typescript
import { AuthenticationClient } from '@ministryofjustice/hmpps-auth-clients'
import { PermissionsService } from '@ministryofjustice/hmpps-prison-permissions-lib'

...

const permissionsService = PermissionsService.create({
  prisonerSearchConfig: config.apis.prisonerSearchApi,
  authenticationClient: new AuthenticationClient(config.apis.hmppsAuth, logger, tokenStore),
  logger,
  telemetryClient,
})
```

##### 2b. Optionally, enable checking with the HMPPS Permissions API

This exposes functionality to check whether a given person is a high-profile prisoner.

NB: While currently optional, this step may become mandatory in a future major version.

When creating the service, provide this extra parameter:

* `permissionsConfig`: [Permissions API](https://github.com/ministryofjustice/hmpps-permissions-api) configuration
  conforming to the `hmpps-typescript-lib`’s
  `ApiConfig` [interface](https://github.com/ministryofjustice/hmpps-typescript-lib/blob/main/packages/rest-client/src/main/types/ApiConfig.ts)

e.g.

```typescript
import { AuthenticationClient } from '@ministryofjustice/hmpps-auth-clients'
import { PermissionsService } from '@ministryofjustice/hmpps-prison-permissions-lib'

...

const permissionsService = PermissionsService.create({
  permissionsConfig: config.apis.permissionsApi,
  prisonerSearchConfig: config.apis.prisonerSearchApi,
  authenticationClient: new AuthenticationClient(config.apis.hmppsAuth, logger, tokenStore),
  logger,
  telemetryClient,
})
```

See 3b for the additional role that is required.

#### 3. Ensure your client has the necessary roles

All clients require `ROLE_VIEW_PRISONER_DATA` in order to be able to successfully call
Prisoner Search ([see Swagger docs](https://prisoner-search-dev.prison.service.justice.gov.uk/swagger-ui/index.html)).

##### 3b. When enabling the HMPPS Permissions API in 2b

Clients require `ROLE_PERMISSIONS_API__HIGH_PROFILE_PRISONERS__RO` in order to be able to successfully call the
HMPPS Permissions API ([see Swagger docs](https://permissions-api-dev.hmpps.service.justice.gov.uk/swagger-ui/index.html)).

#### 4. Add middleware to your service's routes

`prisonerPermissionsGuard` blocks access when one of the given permissions is not granted to the user.

e.g.

```typescript
import { PrisonerBasePermission, prisonerPermissionsGuard } from '@ministryofjustice/hmpps-prison-permissions-lib'

router.get(
  '/prisoner/:prisonerNumber/details',
  prisonerPermissionsGuard(permissionsService, { requestDependentOn: [PrisonerBasePermission.read] }),
  (req, res) => {
    // only users with permission are handled
  }
)
```

This guard automatically sets `req.middleware.prisonerData` with prisoner details, if not already provided.

##### 4b. When enabling the HMPPS Permissions API in 2b

`isHighProfilePrisonerMiddleware` can be used to set `res.locals` flags for high-profile prisoners using the permissions api.

- `isHighProfilePrisoner` is true when the prisoner in the request is high-profile.
- `isHighProfilePrisonerOutsideCaseloads` is true when the prisoner in the request is high-profile,
  still in prison, but not in user’s caseloads. Always false for non-prison users.

NB: `req.middleware.prisonerData` needs to be set to the prisoner in question
which is most easily done using `prisonerPermissionsGuard` above.

`highProfilePrisonerGuard` can be used to forbid access to high-profile prisoners
by passing an error to the next request handler.

NB: `res.locals.isHighProfilePrisoner` and `res.locals.isHighProfilePrisonerOutsideCaseloads` need to be set
which is most easily done using `isHighProfilePrisonerMiddleware` above.

e.g.

```typescript
router.get(
  '/prisoner/:prisonerNumber/details',
  ...
  prisonerPermissionsGuard(permissionsService, { requestDependentOn: [PrisonerBasePermission.read] }),
  isHighProfilePrisonerMiddleware(permissionsService),
  highProfilePrisonerGuard('any'),
  (req, res) => {
    // only prisoners who are not high-profile are accessible
  }
)
```

#### 5. Ensure you handle 403s as required

If the user does not have the required permissions listed in `requestDependentOn`,
then the `prisonerPermissionsGuard` middleware will throw a `PrisonerPermissionError` with a status code of 403.
The Typescript Template by default logs the user out when encountering an error status of 403,
see [here](https://github.com/ministryofjustice/hmpps-template-typescript/blob/main/server/errorHandler.ts#L9).

#### 6. Make use of the permissions checking utility in your code

You can check if a particular permission is granted in your code simply by using the isGranted method, for example:

```typescript
isGranted(PrisonerMoneyPermission.read, res.locals.prisonerPermissions)
```

#### 7. Make use of the permissions checking utility directly in your nunjucks templates

You also can check permissions directly in nunjucks templates by:

* Configuring the nunjucks environment in your `nunjucksSetup.ts` file or equivalent:

  ```typescript
  // Enable permissions checking in templates:
  setupNunjucksPermissions(njkEnv)
  ```

* Using the permissions check in the template, for example:

  ```nunjucks
  {% if isGranted(PrisonerMoneyPermission.read, prisonerPermissions) %}
    ...
  {% endif %}
  ```

To mock permissions in your tests, follow [these instructions](readme/mocking.md).

#### 8. Make use of PermissionsService methods that call HMPPS apis on your behalf

If not using the guard from step 4, you can retrieve details from prisoner search:

```typescript
permissionsService.getPrisonerDetails(prisonerNumber)
```

##### 8b. When enabling the HMPPS Permissions API in 2b

You can check whether a prisoner, or a group, are considered to be high-profile.

```typescript
permissionsService.checkHighProfilePrisonerStatus(prisonerNumber)
permissionsService.checkHighProfilePrisonerStatuses(prisonerNumbersToCheck)
```

## For library developers:

1. [Publishing to NPM](readme/publishing.md)
2. [Contributing to permissions](readme/contributing.md)
3. [Versioning guidance](readme/versioning.md)
