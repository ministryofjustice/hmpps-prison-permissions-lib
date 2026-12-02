import type { NextFunction, Request, RequestHandler, Response } from 'express'
import { SanitisedError } from '@ministryofjustice/hmpps-rest-client'
import prisonerPermissionsGuard from './PrisonerPermissionsGuard'
import PrisonerPermissionError from '../types/public/errors/PrisonerPermissionError'
import { prisonUserMock } from '../testUtils/UserMocks'
import { prisonerMock } from '../testUtils/PrisonerMocks'
import { PersonSentenceCalculationPermission } from '../types/public/permissions/domains/sentenceAndOffence/personSentenceCalculation/PersonSentenceCalculationPermissions'
import {
  PrisonerBasePermission,
  PrisonerPermission,
  PrisonerPermissions,
} from '../types/public/permissions/prisoner/PrisonerPermissions'
import PermissionsService from '../services/permissions/PermissionsService'
import { prisonerPermissionPaths } from '../types/public/permissions/prisoner/PrisonerPermissionPaths'
import { setPrisonerPermission } from '../services/permissions/utils/PermissionUtils'
import { prisonerPermissionsMock } from '../testUtils/PrisonerPermissionsMock'

const examplePermissions = {
  [PrisonerBasePermission.read]: true,
} as PrisonerPermissions

let req: Request
let res: Response
let next: NextFunction

describe('PrisonerPermissionsGuard', () => {
  let permissionsService: PermissionsService

  let permissionsGuard: RequestHandler

  beforeEach(() => {
    res = { locals: { user: prisonUserMock } } as Response
    req = {
      params: { prisonerNumber: prisonerMock.prisonerNumber },
      query: {},
      session: {},
      middleware: { prisonerData: prisonerMock },
    } as unknown as Request
    next = jest.fn()

    permissionsService = {
      getPrisonerPermissions: jest.fn(),
      isUserAKeyWorkerAtPrison: jest.fn(),
      getPrisonerDetails: jest.fn(),
    } as unknown as PermissionsService
  })

  describe('required permissions checked', () => {
    it.each(Object.keys(prisonerPermissionPaths) as PrisonerPermission[])(
      'requestDependentOn: %s successfully checked',
      async (permission: PrisonerPermission) => {
        await checkPermissionsGuard(setPrisonerPermission(permission, true, prisonerPermissionsMock), true)
        await checkPermissionsGuard(setPrisonerPermission(permission, false, prisonerPermissionsMock), false)

        async function checkPermissionsGuard(permissions: PrisonerPermissions, expectSuccess: boolean) {
          permissionsGuard = prisonerPermissionsGuard(permissionsService, { requestDependentOn: [permission] })
          permissionsService.getPrisonerPermissions = jest.fn(() => permissions)

          await permissionsGuard(req, res, next)

          if (expectSuccess) {
            expectRequestAllowed(permissions)
          } else {
            expectRequestDenied([permission])
          }
        }
      },
    )
  })

  describe('multiple required permissions checked', () => {
    it('request succeeds when all permission checks pass', async () => {
      const permissions = {
        ...setPrisonerPermission(PersonSentenceCalculationPermission.read, true, prisonerPermissionsMock),
        [PrisonerBasePermission.read]: true,
      } as unknown as PrisonerPermissions

      permissionsService.getPrisonerPermissions = jest.fn(() => permissions)

      permissionsGuard = prisonerPermissionsGuard(permissionsService, {
        requestDependentOn: [PrisonerBasePermission.read, PersonSentenceCalculationPermission.read],
      })

      await permissionsGuard(req, res, next)

      expectRequestAllowed(permissions)
    })

    it('request fails when a single permission check fails', async () => {
      const permissions = {
        ...setPrisonerPermission(PersonSentenceCalculationPermission.read, false, prisonerPermissionsMock),
        [PrisonerBasePermission.read]: true,
      } as unknown as PrisonerPermissions

      permissionsService.getPrisonerPermissions = jest.fn(() => permissions)

      permissionsGuard = prisonerPermissionsGuard(permissionsService, {
        requestDependentOn: [PrisonerBasePermission.read, PersonSentenceCalculationPermission.read],
      })

      await permissionsGuard(req, res, next)

      expectRequestDenied([PersonSentenceCalculationPermission.read])
    })

    it('request fails when multiple permission checks fail', async () => {
      const permissions = {
        ...setPrisonerPermission(PersonSentenceCalculationPermission.read, false, prisonerPermissionsMock),
        [PrisonerBasePermission.read]: false,
      } as unknown as PrisonerPermissions

      permissionsService.getPrisonerPermissions = jest.fn(() => permissions)

      permissionsGuard = prisonerPermissionsGuard(permissionsService, {
        requestDependentOn: [PrisonerBasePermission.read, PersonSentenceCalculationPermission.read],
      })

      await permissionsGuard(req, res, next)

      expectRequestDenied([PrisonerBasePermission.read, PersonSentenceCalculationPermission.read])
    })
  })

  describe('prisoner data already available', () => {
    beforeEach(() => {
      permissionsService.getPrisonerPermissions = jest.fn(() => examplePermissions)
      permissionsGuard = prisonerPermissionsGuard(permissionsService, {
        requestDependentOn: [PrisonerBasePermission.read],
      })
    })

    it('sets permissions and calls next()', async () => {
      await permissionsGuard(req, res, next)

      expectRequestAllowed(examplePermissions)
    })
  })

  describe('prisoner data retrieved from prisoner search', () => {
    beforeEach(() => {
      req.middleware = {}
      permissionsService.getPrisonerDetails = jest.fn(() => Promise.resolve(prisonerMock))

      permissionsService.getPrisonerPermissions = jest.fn(() => examplePermissions)
      permissionsGuard = prisonerPermissionsGuard(permissionsService, {
        requestDependentOn: [PrisonerBasePermission.read],
      })
    })

    it('sets permissions and calls next()', async () => {
      await permissionsGuard(req, res, next)

      expectRequestAllowed(examplePermissions)
    })

    it('propagates errors returned by prisoner search api', async () => {
      // typical case is prisoner number is not found
      permissionsService.getPrisonerDetails = jest.fn(() => {
        const error = new SanitisedError('Page Not Found')
        error.responseStatus = 404
        throw error
      })

      await expect(() => permissionsGuard(req, res, next)).rejects.toThrow('Page Not Found')

      expect(next).not.toHaveBeenCalled()
    })

    describe('finding the prisoner number in request', () => {
      it('when it is in the path, ignoring query string', async () => {
        req.query.prisonerNumber = 'B1234BB'

        await permissionsGuard(req, res, next)

        expectRequestAllowed(examplePermissions)
        expect(permissionsService.getPrisonerDetails).toHaveBeenCalledWith(prisonerMock.prisonerNumber)
        expect(permissionsService.getPrisonerDetails).not.toHaveBeenCalledWith('B1234BB')
      })

      it('when it is in the query string', async () => {
        delete req.params.prisonerNumber
        req.query.prisonerNumber = prisonerMock.prisonerNumber

        await permissionsGuard(req, res, next)

        expectRequestAllowed(examplePermissions)
        expect(permissionsService.getPrisonerDetails).toHaveBeenCalledWith(prisonerMock.prisonerNumber)
      })

      it('when it is absent', async () => {
        delete req.params.prisonerNumber

        await permissionsGuard(req, res, next)

        expectRequestFailed('Could not retrieve prisoner data')
        expect(permissionsService.getPrisonerDetails).not.toHaveBeenCalled()
      })
    })
  })

  describe('no permissions listed as dependent', () => {
    it('throws exception', () => {
      expect(() => prisonerPermissionsGuard(permissionsService, { requestDependentOn: [] })).toThrow(
        'Unprotected route, must provide at least one dependent permission',
      )
    })
  })
})

function expectRequestAllowed(expected: PrisonerPermissions) {
  expect(next).toHaveBeenCalledWith()
  expect(req.middleware?.prisonerData).toEqual(prisonerMock)
  expect(res.locals.prisonerPermissions).toEqual(expected)
}

function expectRequestDenied(failedPermissionChecks: PrisonerPermission[]) {
  expect(next).toHaveBeenCalledWith(new PrisonerPermissionError('Denied permissions', failedPermissionChecks))
}

function expectRequestFailed(error: string) {
  expect(next).toHaveBeenCalledWith(new Error(error))
}
