import type Prisoner from '../../data/hmppsPrisonerSearch/interfaces/Prisoner'
import type { PermissionsServiceInterface } from './interfaces/PermissionsService'
import { PermissionCheckStatus } from '../../types/internal/permissions/PermissionCheckStatus'
import type { HmppsUser } from '../../types/internal/user/HmppsUser'
import { Role } from '../../types/internal/user/Role'
import { PersonSentenceCalculationPermission } from '../../types/public/permissions/domains/sentenceAndOffence/personSentenceCalculation/PersonSentenceCalculationPermissions'
import { PrisonerBasePermission } from '../../types/public/permissions/prisoner/PrisonerPermissions'
import { isGranted } from '../../types/public/permissions/prisoner/PrisonerPermissionsUtils'
import { prisonerSearchClientMock } from '../../testUtils/ApiClientMocks'
import { prisonUserMock } from '../../testUtils/UserMocks'
import { prisonerMock } from '../../testUtils/PrisonerMocks'
import PermissionsLogger from './PermissionsLogger'
import PermissionsService from './PermissionsService'

jest.mock('./PermissionsLogger')

describe('PermissionsService', () => {
  const prisonerSearchClient = prisonerSearchClientMock()
  const permissionsLogger = jest.mocked(new PermissionsLogger(console))
  let service: PermissionsServiceInterface

  beforeEach(() => {
    jest.resetAllMocks()

    // @ts-expect-error - We are using a private constructor here for testing
    service = new PermissionsService(prisonerSearchClient, permissionsLogger)
  })

  describe('service creation', () => {
    it.each([
      { scenario: 'normal permissions', extraParams: {}, expectReadOnly: false },
      { scenario: 'read-only permissions', extraParams: { readOnly: true }, expectReadOnly: true },
    ])(
      'public static create method should call private constructor for $scenario',
      ({ extraParams, expectReadOnly }) => {
        const newService = PermissionsService.create({
          prisonerSearchConfig: {
            url: 'http://localhost/prisonerSearch',
            timeout: { response: 3_000, deadline: 10_000 },
            agent: { timeout: 3_000 },
          },
          authenticationClient: { getToken: jest.fn().mockResolvedValue('token583') },
          ...extraParams,
        })

        expect(newService).toHaveProperty('prisonerSearchClient')
        expect(newService).toHaveProperty('permissionsLogger')
        expect(newService).toHaveProperty('readOnly', expectReadOnly)
      },
    )
  })

  describe('getPrisonerPermissions', () => {
    // Individual permission tests are covered in their respective check test files
    it('generates prisoner permissions', () => {
      const permissions = service.getPrisonerPermissions({
        user: prisonUserMock,
        prisoner: prisonerMock,
        requestDependentOn: [PrisonerBasePermission.read],
      })

      expect(permissions).toBeDefined()
      expect(permissions[PrisonerBasePermission.read]).toBeTruthy()
    })

    describe('logging permission failures', () => {
      const prisonerNotInCaseload: Prisoner = {
        ...prisonerMock,
        prisonId: 'OTHER',
      }

      it('logs when a required permission check is denied', () => {
        service.getPrisonerPermissions({
          user: prisonUserMock,
          prisoner: prisonerNotInCaseload,
          requestDependentOn: [PrisonerBasePermission.read],
        })

        expect(permissionsLogger.logPermissionCheckStatus).toHaveBeenCalledWith(
          prisonUserMock,
          prisonerNotInCaseload,
          PrisonerBasePermission.read,
          expect.any(String),
        )
      })

      it('does not log when the permission is not in requestDependentOn', () => {
        service.getPrisonerPermissions({
          user: prisonUserMock,
          prisoner: prisonerNotInCaseload,
          requestDependentOn: [],
        })

        expect(permissionsLogger.logPermissionCheckStatus).not.toHaveBeenCalled()
      })

      it('does not log when the permission check passes', () => {
        service.getPrisonerPermissions({
          user: prisonUserMock,
          prisoner: prisonerMock,
          requestDependentOn: [PrisonerBasePermission.read],
        })

        expect(permissionsLogger.logPermissionCheckStatus).not.toHaveBeenCalledWith(
          prisonUserMock,
          prisonerMock,
          PrisonerBasePermission.read,
          expect.any(String),
        )
      })
    })

    describe('readOnly permissions', () => {
      const userWithPermission: HmppsUser = {
        ...prisonUserMock,
        userRoles: [Role.ReleaseDatesCalculator, Role.AdjustmentsMaintainer],
      }
      let readOnlyService: PermissionsServiceInterface

      beforeEach(() => {
        // @ts-expect-error - We are using a private constructor here for testing
        readOnlyService = new PermissionsService(prisonerSearchClient, permissionsLogger, true)
      })

      it('allows read permissions when readOnly is true', () => {
        const permissions = readOnlyService.getPrisonerPermissions({
          user: userWithPermission,
          prisoner: prisonerMock,
          requestDependentOn: [],
        })

        expect(isGranted(PrisonerBasePermission.read, permissions)).toBe(true)
        expect(isGranted(PersonSentenceCalculationPermission.read, permissions)).toBe(true)
      })

      it('denies write permissions when readOnly is true', () => {
        const permissions = readOnlyService.getPrisonerPermissions({
          user: userWithPermission,
          prisoner: prisonerMock,
          requestDependentOn: [],
        })

        expect(isGranted(PersonSentenceCalculationPermission.edit, permissions)).toBe(false)
        expect(isGranted(PersonSentenceCalculationPermission.edit_adjustments, permissions)).toBe(false)
      })

      it(`logs permission denied reason as 'READ_ONLY'`, () => {
        readOnlyService.getPrisonerPermissions({
          user: userWithPermission,
          prisoner: prisonerMock,
          requestDependentOn: [PersonSentenceCalculationPermission.edit_adjustments],
        })

        expect(permissionsLogger.logPermissionCheckStatus).toHaveBeenCalledWith(
          userWithPermission,
          prisonerMock,
          PersonSentenceCalculationPermission.edit_adjustments,
          PermissionCheckStatus.READ_ONLY,
        )
      })

      it('allows write permissions when readOnly is false', () => {
        const permissions = service.getPrisonerPermissions({
          user: userWithPermission,
          prisoner: prisonerMock,
          requestDependentOn: [],
        })

        expect(
          permissions.domainGroups.sentenceAndOffence.personSentenceCalculation[
            PersonSentenceCalculationPermission.edit_adjustments
          ],
        ).toBe(true)
      })
    })

    describe('duplicate records', () => {
      const userWithPermission: HmppsUser = {
        ...prisonUserMock,
        userRoles: [Role.ReleaseDatesCalculator, Role.AdjustmentsMaintainer],
      }

      const prisonerInCaseload: Prisoner = {
        ...prisonerMock,
        prisonId: prisonUserMock.activeCaseLoadId,
      }

      const prisonerNotInCaseload: Prisoner = {
        ...prisonerMock,
        prisonId: 'OTHER',
      }

      it('upgrades read permissions from duplicate records', () => {
        const permissions = service.getPrisonerPermissions({
          user: userWithPermission,
          prisoner: prisonerNotInCaseload,
          requestDependentOn: [PrisonerBasePermission.read],
          duplicateRecords: [prisonerInCaseload],
        })

        expect(isGranted(PrisonerBasePermission.read, permissions)).toBe(true)
        expect(isGranted(PersonSentenceCalculationPermission.read, permissions)).toBe(true)
      })

      it('logs when a required permission is upgraded by a duplicate record', () => {
        service.getPrisonerPermissions({
          user: userWithPermission,
          prisoner: prisonerNotInCaseload,
          requestDependentOn: [PrisonerBasePermission.read],
          duplicateRecords: [prisonerInCaseload],
        })

        expect(permissionsLogger.logPermissionGrantedByDuplicate).toHaveBeenCalledWith(
          userWithPermission,
          prisonerNotInCaseload,
          [prisonerInCaseload],
          PrisonerBasePermission.read,
        )
      })

      it('does not log when permission is not in requestDependentOn', () => {
        service.getPrisonerPermissions({
          user: userWithPermission,
          prisoner: prisonerNotInCaseload,
          requestDependentOn: [],
          duplicateRecords: [prisonerInCaseload],
        })

        expect(permissionsLogger.logPermissionGrantedByDuplicate).not.toHaveBeenCalled()
      })

      it('does not log when permission was already granted on base record', () => {
        service.getPrisonerPermissions({
          user: userWithPermission,
          prisoner: prisonerInCaseload,
          requestDependentOn: [PrisonerBasePermission.read],
          duplicateRecords: [prisonerNotInCaseload],
        })

        expect(permissionsLogger.logPermissionGrantedByDuplicate).not.toHaveBeenCalled()
      })

      it('does not grant write permissions from duplicate records', () => {
        const permissions = service.getPrisonerPermissions({
          user: userWithPermission,
          prisoner: prisonerNotInCaseload,
          requestDependentOn: [PersonSentenceCalculationPermission.edit_adjustments],
          duplicateRecords: [prisonerInCaseload],
        })

        expect(isGranted(PersonSentenceCalculationPermission.edit_adjustments, permissions)).toBe(false)
        expect(permissionsLogger.logPermissionGrantedByDuplicate).not.toHaveBeenCalled()
      })

      it('preserves write permissions from primary record when duplicate has no access', () => {
        const permissions = service.getPrisonerPermissions({
          user: userWithPermission,
          prisoner: prisonerInCaseload,
          requestDependentOn: [PersonSentenceCalculationPermission.edit_adjustments],
          duplicateRecords: [prisonerNotInCaseload],
        })

        expect(isGranted(PersonSentenceCalculationPermission.edit_adjustments, permissions)).toBe(true)
      })

      it('combines read permissions from multiple duplicate records', () => {
        const anotherPrisonerInCaseload: Prisoner = {
          ...prisonerMock,
          prisonId: prisonUserMock.activeCaseLoadId,
        }

        const permissions = service.getPrisonerPermissions({
          user: userWithPermission,
          prisoner: prisonerNotInCaseload,
          requestDependentOn: [PrisonerBasePermission.read],
          duplicateRecords: [prisonerNotInCaseload, anotherPrisonerInCaseload],
        })

        expect(isGranted(PrisonerBasePermission.read, permissions)).toBe(true)
        expect(permissionsLogger.logPermissionGrantedByDuplicate).toHaveBeenCalledWith(
          userWithPermission,
          prisonerNotInCaseload,
          [prisonerNotInCaseload, anotherPrisonerInCaseload],
          PrisonerBasePermission.read,
        )
      })

      it('returns base permissions when no duplicate records provided', () => {
        const permissions = service.getPrisonerPermissions({
          user: userWithPermission,
          prisoner: prisonerInCaseload,
          requestDependentOn: [PrisonerBasePermission.read],
          duplicateRecords: [],
        })

        expect(isGranted(PrisonerBasePermission.read, permissions)).toBe(true)
        expect(permissionsLogger.logPermissionGrantedByDuplicate).not.toHaveBeenCalled()
      })

      it('returns base permissions when duplicateRecords is undefined', () => {
        const permissions = service.getPrisonerPermissions({
          user: userWithPermission,
          prisoner: prisonerInCaseload,
          requestDependentOn: [PrisonerBasePermission.read],
        })

        expect(isGranted(PrisonerBasePermission.read, permissions)).toBe(true)
        expect(permissionsLogger.logPermissionGrantedByDuplicate).not.toHaveBeenCalled()
      })
    })
  })

  describe('getPrisonerDetails', () => {
    it('returns result from Prisoner Search client', async () => {
      const prisonerData = { prisonerNumber: 'A1234BC' } as Prisoner

      prisonerSearchClient.getPrisonerDetails.mockResolvedValue(prisonerData)

      expect(await service.getPrisonerDetails('A1234BC')).toEqual(prisonerData)
    })
  })
})
