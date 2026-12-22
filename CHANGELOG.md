# Change log

Please use this to capture reasoning behind changes:

## 6.1.0

Added CSRA edit permissions for editing a prisoner’s CSRA assessment and review.

These permissions require the prisoner to be in one of the user’s active case loads and the matching DPS role:
`ROLE_CSRA__ASSESSMENT_EDIT` or `ROLE_CSRA__REVIEW_EDIT`. Released prisoners, restricted patients, and transferring
prisoners cannot be edited.

## 6.0.0

Adds support for checking whether a person is considered to be a high-profile prisoner.
This requires additional configuration of the permissions service (see README).

`isHighProfilePrisonerMiddleware` and `highProfilePrisonerGuard` middleware can help control access to
high-profile prisoners. At this stage, no prisoner permissions are affected by this classification.

If this functionality is not needed, existing configuration and usage should not need to change,
but it’s worth testing thoroughly.

In terms of the typescript definitions, some public interface types have been relaxed and several new ones are exported.

## 5.3.1

No real changes, just a maintenance release.

## 5.3.0

Updated select Core Person Record and Personal Relationships permissions to use the `inUsersCaseLoad` check rather
than `baseCheck` only.  This is to match current behaviour in the Prisoner Profile so there is no change
to what users can access but it means that the permissions library is now faithful to the current behaviour
in the Prisoner Profile.  The Prisoner Profile will be updated to use the permissions library for these checks.

## 5.2.0

Updated x-ray body scan read & edit permissions to no longer require DPS app developer role.

## 5.1.0

A further change to prisoner property permissions allowing users with only Global Search role to view the prisoner
property overview but not see the link to view further prisoner property details in the Prisoner Property service unless
they have the Released Prisoner Viewing role.

## 5.0.0

This is technically a breaking change, but it is not expected to affect any clients since the permissions involved were
not being consumed yet. This change distinguishes subtle differences between being able to see a prisoner's property
'overview' (simple statistics about property counts) and being able to see further details about that property via the
Prisoner Property service. The updated set of permissions are now:

* `PrisonerPropertyPermission.read_property_overview` - this follows the base check apart from requiring the 'Inactive
  Bookings (Released Prisoner Viewing)' role to be able to see the property overview for
  released/transferring/restricted patient prisoners.
* `PrisonerPropertyPermission.read_property_details` - in addition to the requirements for `read_property_overview`, if
  a prisoner is in prison the user must have caseload access to view the property details.
* `PrisonerPropertyPermission.edit_property` - in addition to the requirements for `read_property_details`, the user
  must also have the `Prisoner Property Manage` role.

There are further considerations that we need to make for the Prisoner Property service to adopt the library for these
permissions to enable it to add the context of the prisoner's property being in another prison to the prisoner which
will be addressed in a future release.

## 4.5.1

Fix to deployment pipeline should stop `npm` incorrectly becoming a direct dependency.

## 4.5.0

Adding Prisoner Property domain permissions to the library:

* `PrisonerPropertyPermission.read_property` - requiring the user to have the prisoner's prison in their caseload
* `PrisonerPropertyPermission.edit_property` - in order to add/modify/delete prisoner property, in addition to the user
  having the prisoner's prison in their caseload, they must also have the `ROLE_PRISONERPROP__MANAGE` role.

## 4.4.0

Updated x-ray body scan read & edit permissions to match and permit access to a prisoner who has moved out of the user’s
case loads within the last 31 days.

## 4.3.0

### X-ray body scan initial permissions

Added simple permissions guarding XRBS read/edit. Performs a base check and looks for `ROLE_PRISON` and
`DPS_APPLICATION_DEVELOPER` for now.

## 4.2.0

### Person Sentence Calculation permissions

`PersonSentenceCalculationPermission.read` is redefined to be the base check only. This is the permission for reading
Court Cases and Release Dates data (e.g. CCARD readonly overview).

The previous calculator-role behaviour of `.read` (`ROLE_RELEASE_DATES_CALCULATOR`) moves to a new permission:

```
PersonSentenceCalculationPermission.edit = 'prisoner:person-sentence-calculation:edit'
```

`PersonSentenceCalculationPermission.edit_adjustments` is unchanged.

In line with these updates, the prisoner profile contract has changed.

### Upgrading

Prisoner Profile currently uses `.read` to decide whether to show the Court cases and release dates card. After this
change, that card must be gated with `.edit` instead. Use `.read` for readonly Court Cases and Release Dates access
(base check).

## 4.1.0

Strengthened `PersonCommunicationNeedsPermission.read_language` to check for whether the prisoner is in the user's
caseload.

## 4.0.0

`applicationinsights` has been removed as a dependency.

Previously, `PermissionsService.create()` accepted a `TelemetryClient` imported from `applicationinsights`. It now
accepts anything satisfying a simple `TelemetryClient` interface which this library exports.

### Upgrading

The `TelemetryClient` interface has this signature:

```typescript
trackEvent(name
:
string, attributes ? : Record<string, string | number | boolean>
):
void
```

It's recommended to use `@ministryofjustice/hmpps-azure-telemetry` because the telemetry client it provides matches the
interface directly:

```typescript
import { telemetry } from '@ministryofjustice/hmpps-azure-telemetry'

const prisonPermissionsService = PermissionsService.create({
  ...
    telemetryClient
:
telemetry,
})
```

If using the `applicationinsights` package, please note:
The `applicationinsights` `TelemetryClient` uses a very similar yet slightly different `trackEvent` signature, so you
will need to wrap it.

If you are not passing a telemetry client (not recommended), no changes are needed.

## 3.0.1

Updated dependencies

## 3.0.0

Drops support for node 20 (which is no longer maintained) and adds support for node 26.

## 2.6.0

The following permissions now use the `inUsersCaseLoad` check rather than `baseCheck` only.

```
CorePersonRecordPermission.read_place_of_birth
CorePersonRecordPermission.read_nationality
PersonProtectedCharacteristicsPermission.read_sexual_orientation
PersonHealthAndMedicationPermission.read_smoker
PersonalRelationshipsPermission.read_number_of_children
PersonalRelationshipsPermission.read_domestic_status
```

In line with these updates, the prisoner profile contract has changed.

## 2.5.1

Updated dependencies

## 2.5.0

Restricted diet and allergy read access for global search and updated dependencies.

## 2.4.1

Fixed duplicate record conditional upgrade and updated dependencies.

## 2.4.0

The Connect DPS team have been supporting a request to make duplicate prisoner records more visible to users. The policy
is that if a prisoner record is a duplicate of a record that a user has access to, then the user should have read-only
access to the duplicate record if they wouldn't otherwise have had access. This allows users to see if there is any
relevant information in the duplicate record that they may need to be aware of when working with the prisoner.

This release introduces support for this policy in the permissions library. The client currently needs to supply a list
of prisoner search results for the duplicate prisoner records by placing them in
`req.middleware.duplicatePrisonerData`. Duplicate prison numbers are found by making a request to the
`hmpps-person-record` API. This is optional, if the client does not provide this data then the library will continue to
function as before but without any additional access to duplicate records.

When a required permission is upgraded by a duplicate record, this is logged for audit purposes.

## 2.3.0

Adding an extra option `readOnly` to the `PermissionsService` which defaults to `false`. When set to `true`, this will
only grant read permissions. This allows a service to configure itself as read-only if required. This was initially
required by the Prisoner Profile to display a read-only view of duplicate prisoner profiles.

## 2.2.1

Minor dependency update

## 2.2.0

Introduced permissions for the Prisoner Moves domain. The first couple of permissions added are
`PrisonerMovesPermission.read_temporary_absence` and `PrisonerMovesPermission.edit_temporary_absence`, both of which
follow the base checks and just require additional roles.

# 2.1.0

Adds the sensitive edits role to the edit_contacts permission so users can edit Next of Kin and Emergency contacts in
the prisoner profile without requiring Contacts Administrator or Authoriser roles.

# 2.0.1

Fixes incorrect usage of `previousPrisonId` and `previousPrisonLeavingDate` when checking contacts read permissions.
These are only used in the context of transfers, not releases. The correct ones now in use are `lastPrisonId` and
`releaseDate`.

# 2.0.0

Replaced contacts read permissions check with one that handles released prisoners differently. Checks for current
prisoners are unaffected.

To be permitted to read contacts for released prisoners:

- the user's roles must include `InactiveBookings` and one or both of the following:
  `ContactsAdministrator, ContactsAuthoriser`
- the prisoner must have been released within the last 3 years (`PermissionCheckStatus.EXCEEDS_TIME_RESTRICTION`)
- the previous prison of the prisoner must match the user's caseload

These changes were requested by the contacts team after noticing the 'External Contacts' widget was not showing on the
prisoner profiles of released prisoners. This was due to a caseload mismatch, as the assigned caseload for released
prisoners is 'OUT'.

## 1.1.2

Moved `@ministryofjustice/hmpps-npm-script-allowlist` to be a `dev` dependency as it’s used when working on this package
itself and not by clients.

## 1.1.1

Updated `dev` dependencies; no client-facing changes.

## 1.1.0

Introducing `PrisonerSchedulePermission.read_schedule` to match and replace the existing logic in the Prisoner Profile
for reading a prisoner's schedule. This permission requires the user to have the prisoner's prison in their caseload.

## 1.0.0

### Breaking changes:

* Renamed `PrisonerIncentivesPermission.read` to `PrisonerIncentivesPermission.read_incentive_level` to distinguish
  between reading just the incentive level vs the incentives history and comments. This only affected the Prisoner
  Profile contract tests.

### New features:

* Introduction of `PrisonerIncentivesPermission.read_incentive_level_history`.

  We reviewed the permissions around incentives and found that there were conflicting permissions between displaying the
  incentive level in the Prisoner Profile banner, the incentives card in the Prisoner Profile overview and the
  incentives service itself. Connect DPS and the Incentives team agreed that just reading the incentive level should
  follow the base checks for the profile, whilst reading the incentives history and comments should not be allowed for
  prisoners in a prison outside the user's caseload.

  We have therefore introduced a new permission to capture the incentive level history permission.

* Introduction of CSRA permissions for reading the CSRA rating of a prisoner and also the history and details of CSRA
  assessments.

  It was decided (see Slack #hmpps-data-domains on 17/11/25) that CSRA should sit in the 'Prisoner Specific Risks'
  domain, `as it is solely an assessment of their suitability to share a cell and who with`

  The permissions mirror the logic that was used in the Prisoner Profile.

* Introduction of a `PersonPrisonCategoryPermission.read` permission that matches the base checks. This matched the
  existing logic in the Prisoner Profile for reading a prisoner's category.

## 0.5.0

No functionality changes. Dependencies updated and support for node 24 has been added.

## 0.4.0

Access period for users with both the `POM` and `GLOBAL_SEARCH` roles to access prisoner case notes after a transfer
extended from 30 to 90 days.

## 0.3.0

Official release for updates to the Case Notes and Religion permissions.

**Case Notes Permissions:**

Previously if a user had both the `POM` and `GLOBAL_SEARCH` roles they would be able read/write case notes any prisoner.
The case notes permissions have now been updated so that users with both the `POM` and `GLOBAL_SEARCH` roles will only
be able to read/write a prisoner's case notes if the prisoner has been in the users establishment within the last 30
days.

The permissions check requires additional data to be passed in via the `Prisoner` which now expects the
`previousPrisonId` and `previousPrisonLeavingDate` fields to be present. This data has been added to the prisoner search
API so clients using the permissions library will need to ensure the following fields are present in the `Prisoner`
interface.

```
export default interface Prisoner {
  prisonerNumber: string
  prisonId?: string
  restrictedPatient: boolean
  supportingPrisonId?: string
  previousPrisonId?: string
  previousPrisonLeavingDate?: string
}
```

**Religion and Belief Permissions:**

The permissions check for `PersonProtectedCharacteristicsPermission.read_religion_and_belief` updated to only allow read
access to a prisoner's religion data to users who are part of the prisoner's caseload.

## 0.3.0-alpha.1

Alpha release to test changes to the case notes and religion permissions.

## 0.2.0

Incident response. We are introducing an additional role enabling staff to upload photos via DPS.

This is in addition to the existing sensitive edit role to allow rollout of the feature independently of Prisoner
Profile edit.

## 0.1.0

Additional personal relationships (contacts) permissions introduced to enable hmpps-contacts-ui to make use of the
library and for the Prisoner Profile and the Contacts UI to align on whether a user has access to a prisoner's contacts.

Connect DPS and the Contacts team have agreed to allow contacts read permission for anyone with the prisoner's prison in
their caseload (rather than requiring an active caseload match as was initially implemented in the Contacts UI).
Contacts, restrictions and visit approval edits adopt the same role checks as were implemented in the Contacts UI
codebase.

We are keeping the divergence between the rules around editing Next of Kin and Emergency Contacts via the prisoner
profile for now to enable the Profile Edit and Contacts to role out to users independently, but we will aim to unify
these permissions once both rollouts are complete.

## 0.0.1

Initial release supporting the Prisoner Profile permissions.

## 0.0.1-alpha.1 to 0.0.1-alpha.15

Pre-releases used to incrementally replace the prisoner profile permissions logic.
