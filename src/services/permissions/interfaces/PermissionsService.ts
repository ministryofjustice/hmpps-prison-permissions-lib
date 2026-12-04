import type { ApiConfig, AuthenticationClient } from '@ministryofjustice/hmpps-rest-client'
import type bunyan from 'bunyan'
import type { PermissionsClientInterface } from '../../../data/hmppsPermissions/interfaces/Client'
import type { PrisonerSearchClientInterface } from '../../../data/hmppsPrisonerSearch/interfaces/Client'
import type Prisoner from '../../../data/hmppsPrisonerSearch/interfaces/Prisoner'
import type { HmppsUser } from '../../../types/internal/user/HmppsUser'
import type {
  PrisonerPermission,
  PrisonerPermissions,
} from '../../../types/public/permissions/prisoner/PrisonerPermissions'
import type { TelemetryClient } from '../../../types/public/telemetry/TelemetryClient'

export interface PermissionsServiceOptions {
  permissionsConfig?: ApiConfig
  prisonerSearchConfig: ApiConfig
  authenticationClient: AuthenticationClient
  logger?: bunyan | typeof console
  telemetryClient?: TelemetryClient
  readOnly?: boolean
}

export interface GetPrisonerPermissions {
  user: HmppsUser
  prisoner: Prisoner
  requestDependentOn: PrisonerPermission[]
  duplicateRecords?: Prisoner[]
}

export interface PermissionsServiceInterface extends PermissionsClientInterface, PrisonerSearchClientInterface {
  getPrisonerPermissions(options: GetPrisonerPermissions): PrisonerPermissions
}
