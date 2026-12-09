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
  /**
   * Optional configuration for the HMPPS Permissions API which, when provided,
   * exposes functionality to check whether a given person is a high-profile prisoner
   */
  permissionsConfig?: ApiConfig
  /** Configuration for the HMPPS Prisoner Search API */
  prisonerSearchConfig: ApiConfig
  /** HMPPS Auth client */
  authenticationClient: AuthenticationClient
  /** A logger which is usually from `bunyan` in HMPPS services, defaulting to console */
  logger?: bunyan | typeof console
  /** When provided, tracks denied permissions with a `prisoner-permission-denied` event */
  telemetryClient?: TelemetryClient
  /** If set to true, will only grant read permissions */
  readOnly?: boolean
}

export interface GetPrisonerPermissions {
  /** The user (typically a PrisonUser) for whom permissions are to be calculated */
  user: HmppsUser
  /** The prisoner for whom permissions are to be calculated */
  prisoner: Prisoner
  /** Permissions that this request requires */
  requestDependentOn: PrisonerPermission[]
  duplicateRecords?: Prisoner[]
}

export interface PermissionsServiceInterface extends PermissionsClientInterface, PrisonerSearchClientInterface {
  /** Calculates a user’s permissions for the given prisoner */
  getPrisonerPermissions(options: GetPrisonerPermissions): PrisonerPermissions
}
