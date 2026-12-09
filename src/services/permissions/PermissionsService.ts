import type PrisonerPermissionsContext from '../../types/internal/permissions/PrisonerPermissionsContext'
import type { HmppsUser } from '../../types/internal/user/HmppsUser'
import { Role } from '../../types/internal/user/Role'
import {
  PrisonerBasePermission,
  PrisonerPermission,
  PrisonerPermissions,
} from '../../types/public/permissions/prisoner/PrisonerPermissions'
import { isGranted } from '../../types/public/permissions/prisoner/PrisonerPermissionsUtils'
import PermissionsClient from '../../data/hmppsPermissions/PermissionsClient'
import type { PermissionsClientInterface } from '../../data/hmppsPermissions/interfaces/Client'
import PrisonerSearchClient from '../../data/hmppsPrisonerSearch/PrisonerSearchClient'
import type { PrisonerSearchClientInterface } from '../../data/hmppsPrisonerSearch/interfaces/Client'
import type Prisoner from '../../data/hmppsPrisonerSearch/interfaces/Prisoner'
import baseCheck from './checks/baseCheck/BaseCheck'
import interventionsCheck from './checks/domains/interventions/InterventionsCheck'
import personCheck from './checks/domains/person/PersonCheck'
import personPlanAndNeedsCheck from './checks/domains/personPlanAndNeeds/PersonPlanAndNeedsCheck'
import probationCheck from './checks/domains/probation/ProbationCheck'
import prisonerSpecificCheck from './checks/domains/prisonerSpecific/PrisonerSpecificCheck'
import runningAPrisonCheck from './checks/domains/runningAPrison/RunningAPrisonCheck'
import securityCheck from './checks/domains/security/SecurityCheck'
import sentenceAndOffenceCheck from './checks/domains/sentenceAndOffence/SentenceAndOffenceCheck'
import { baseCheckStatus } from './checks/baseCheck/status/BaseCheckStatus'
import { upgradePermissions } from './utils/PermissionUtils'
import PermissionsLogger from './PermissionsLogger'
import type {
  GetPrisonerPermissions,
  PermissionsServiceInterface,
  PermissionsServiceOptions,
} from './interfaces/PermissionsService'

export default class PermissionsService implements PermissionsServiceInterface {
  public static create({
    permissionsConfig,
    prisonerSearchConfig,
    authenticationClient,
    logger = console,
    telemetryClient,
    readOnly = false,
  }: PermissionsServiceOptions): PermissionsService {
    return new this(
      permissionsConfig ? new PermissionsClient(logger, permissionsConfig, authenticationClient) : null,
      new PrisonerSearchClient(logger, prisonerSearchConfig, authenticationClient),
      new PermissionsLogger(logger, telemetryClient),
      readOnly,
    )
  }

  private constructor(
    private readonly permissionsClient: PermissionsClientInterface | null,
    private readonly prisonerSearchClient: PrisonerSearchClientInterface,
    readonly permissionsLogger: PermissionsLogger,
    private readonly readOnly: boolean = false,
  ) {}

  /** Calculates a user’s permissions for the given prisoner */
  public getPrisonerPermissions({
    user,
    prisoner,
    requestDependentOn,
    duplicateRecords = [],
  }: GetPrisonerPermissions): PrisonerPermissions {
    const prisonerPermissions = this.calculatePrisonerPermissions({
      user,
      prisoner,
      requestDependentOn,
    })

    return this.upgradePermissionsFromDuplicateRecords(
      prisoner,
      prisonerPermissions,
      duplicateRecords,
      user,
      requestDependentOn,
    )
  }

  private calculatePrisonerPermissions({
    user,
    prisoner,
    requestDependentOn,
    readOnly = false,
  }: {
    user: HmppsUser
    prisoner: Prisoner
    requestDependentOn: PrisonerPermission[]
    readOnly?: boolean
  }): PrisonerPermissions {
    const context: PrisonerPermissionsContext = {
      user,
      prisoner,
      baseCheckStatus: baseCheckStatus(user, prisoner),
      requestDependentOn,
      permissionsLogger: this.permissionsLogger,
      readOnly: readOnly || this.readOnly,
    }

    return {
      [PrisonerBasePermission.read]: baseCheck(PrisonerBasePermission.read, context),

      domainGroups: {
        interventions: interventionsCheck(context),
        person: personCheck(context),
        personPlanAndNeeds: personPlanAndNeedsCheck(context),
        prisonerSpecific: prisonerSpecificCheck(context),
        probation: probationCheck(context),
        runningAPrison: runningAPrisonCheck(context),
        security: securityCheck(context),
        sentenceAndOffence: sentenceAndOffenceCheck(context),
      },
    }
  }

  /*
   * Policy dictates that users should be permitted the highest level of READ access they have across
   * duplicate records so that they can assess whether any data from the duplicate record is relevant to their work.
   */
  private upgradePermissionsFromDuplicateRecords(
    prisoner: Prisoner,
    basePermissions: PrisonerPermissions,
    duplicateRecords: Prisoner[],
    user: HmppsUser,
    requestDependentOn: PrisonerPermission[],
  ): PrisonerPermissions {
    /*
     * To prevent users with the INACTIVE_BOOKINGS (Released Prisoner Viewing) role being able to gain read access
     * to active prisoner records outside their caseload, by virtue of having access to their inactive duplicate
     * record, we will discount this role when calculating permissions for duplicate records.
     */
    const rolesToDiscountForDuplicateRecords = [Role.InactiveBookings]
    const userWithoutDiscountedRoles = {
      ...user,
      userRoles: user.userRoles.filter(role => !rolesToDiscountForDuplicateRecords.includes(role)),
    }

    const upgradedPermissions = duplicateRecords.reduce((acc, duplicatePrisoner) => {
      const duplicatePrisonerPermissions = this.calculatePrisonerPermissions({
        user: userWithoutDiscountedRoles,
        prisoner: duplicatePrisoner,
        requestDependentOn: [], // Don't log when checking permissions for duplicate records
        readOnly: true, // Only provide additional read-only permission from the duplicate record
      })

      return upgradePermissions(acc, duplicatePrisonerPermissions)
    }, basePermissions)

    requestDependentOn.forEach(requiredPermission => {
      if (!isGranted(requiredPermission, basePermissions) && isGranted(requiredPermission, upgradedPermissions)) {
        this.permissionsLogger.logPermissionGrantedByDuplicate(user, prisoner, duplicateRecords, requiredPermission)
      }
    })

    return upgradedPermissions
  }

  /** True when given prisoner number is for a high-profile prisoner */
  public checkHighProfilePrisonerStatus(prisonerNumber: string): Promise<boolean> {
    if (!this.permissionsClient) {
      throw new Error('Permissions client not configured')
    }
    return this.permissionsClient.checkHighProfilePrisonerStatus(prisonerNumber)
  }

  /** Returns a subset of prisoner numbers for high-profile prisoners (may be an empty set) */
  public checkHighProfilePrisonerStatuses(prisonerNumbersToCheck: string[]): Promise<Set<string>> {
    if (!this.permissionsClient) {
      throw new Error('Permissions client not configured')
    }
    return this.permissionsClient.checkHighProfilePrisonerStatuses(prisonerNumbersToCheck)
  }

  /** Get a prisoner’s details */
  public getPrisonerDetails(prisonerNumber: string): Promise<Prisoner> {
    return this.prisonerSearchClient.getPrisonerDetails(prisonerNumber)
  }
}
