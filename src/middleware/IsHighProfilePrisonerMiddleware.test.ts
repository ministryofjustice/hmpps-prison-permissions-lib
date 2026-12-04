import { BadRequest, InternalServerError } from 'http-errors'
import type { NextFunction, Request, Response } from 'express'
import type Prisoner from '../data/hmppsPrisonerSearch/interfaces/Prisoner'
import type { PrisonUser } from '../types/internal/user/HmppsUser'
import { mockCaseLoad } from '../testUtils/CaseloadMocks'
import { permissionsServiceMock } from '../testUtils/PermissionsServiceMocks'
import { prisonerMock } from '../testUtils/PrisonerMocks'
import { azureUserMock, externalUserMock, prisonUserMock, probationUserMock } from '../testUtils/UserMocks'
import { isHighProfilePrisonerMiddleware } from './IsHighProfilePrisonerMiddleware'

const prisonUserWithDifferentCaseloadsMock: PrisonUser = {
  ...prisonUserMock,
  activeCaseLoadId: 'LEI',
  caseLoads: [mockCaseLoad('LEI', 'Leeds (HMP)', true)],
}

const { prisonerNumber } = prisonerMock
const prisonerInTransferMock: Prisoner = { ...prisonerMock, inOutStatus: 'TRN', prisonId: 'TRN' }
const releasedPrisonerMock: Prisoner = { ...prisonerMock, inOutStatus: 'OUT', prisonId: 'OUT' }
const prisonerWithoutLocationMock: Prisoner = { ...prisonerMock, inOutStatus: undefined, prisonId: undefined }

describe('isHighProfilePrisonerMiddleware', () => {
  const permissionsService = permissionsServiceMock()
  const middleware = isHighProfilePrisonerMiddleware(permissionsService)

  let req: Request
  let res: Response
  let next: NextFunction

  beforeEach(() => {
    req = { middleware: { clientToken: 'tok', prisonerData: prisonerMock } } as unknown as Request
    res = { locals: { user: prisonUserMock } } as Response
    next = jest.fn() as NextFunction
  })

  it('should require prisoner data middleware', async () => {
    delete req.middleware!.prisonerData

    await expect(middleware(req, res, next)).rejects.toThrow('Usage error')

    expect(permissionsService.checkHighProfilePrisonerStatus).not.toHaveBeenCalled()
    expect(next).not.toHaveBeenCalled()
    expect(res.locals.isHighProfilePrisoner).toBeUndefined()
    expect(res.locals.isHighProfilePrisonerOutsideCaseloads).toBeUndefined()
  })

  describe('high-profile prisoners', () => {
    beforeAll(() => {
      permissionsService.checkHighProfilePrisonerStatus.mockResolvedValue(true)
    })

    it.each([
      { scenario: 'prison users when in their caseloads', user: prisonUserMock },
      { scenario: 'Azure AD / Entra ID users', user: azureUserMock },
      { scenario: 'external users', user: externalUserMock },
      { scenario: 'probation users', user: probationUserMock },
    ])('should be flagged to $scenario', async ({ user }) => {
      res.locals.user = user

      await expect(middleware(req, res, next)).resolves.toBeUndefined()

      expect(permissionsService.checkHighProfilePrisonerStatus).toHaveBeenCalledWith(prisonerNumber)
      expect(next).toHaveBeenCalledWith()
      expect(res.locals.isHighProfilePrisoner).toBe(true)
      expect(res.locals.isHighProfilePrisonerOutsideCaseloads).toBe(false)
    })

    it('should be flagged to prison users when not in their caseloads', async () => {
      res.locals.user = prisonUserWithDifferentCaseloadsMock

      await expect(middleware(req, res, next)).resolves.toBeUndefined()

      expect(permissionsService.checkHighProfilePrisonerStatus).toHaveBeenCalledWith(prisonerNumber)
      expect(next).toHaveBeenCalledWith()
      expect(res.locals.isHighProfilePrisoner).toBe(true)
      expect(res.locals.isHighProfilePrisonerOutsideCaseloads).toBe(true)
    })

    describe.each([
      { scenario: 'who are being transferred', prisoner: prisonerInTransferMock },
      { scenario: 'who were released', prisoner: releasedPrisonerMock },
      { scenario: 'who do not have a prison set', prisoner: prisonerWithoutLocationMock },
    ])('$scenario', ({ prisoner }) => {
      beforeEach(() => {
        req.middleware!.prisonerData = prisoner
      })

      it.each([
        { scenario: 'prison users when in their caseloads', user: prisonUserMock },
        { scenario: 'Azure AD / Entra ID users', user: azureUserMock },
        { scenario: 'external users', user: externalUserMock },
        { scenario: 'probation users', user: probationUserMock },
      ])('should be flagged to $scenario', async ({ user }) => {
        res.locals.user = user

        await expect(middleware(req, res, next)).resolves.toBeUndefined()

        expect(permissionsService.checkHighProfilePrisonerStatus).toHaveBeenCalledWith(prisonerNumber)
        expect(next).toHaveBeenCalledWith()
        expect(res.locals.isHighProfilePrisoner).toBe(true)
        expect(res.locals.isHighProfilePrisonerOutsideCaseloads).toBe(false)
      })
    })
  })

  describe('prisoners who are not high-profile', () => {
    beforeAll(() => {
      permissionsService.checkHighProfilePrisonerStatus.mockResolvedValue(false)
    })

    it.each([
      { scenario: 'prison users when in their caseloads', user: prisonUserMock },
      { scenario: 'prison users when not in their caseloads', user: prisonUserWithDifferentCaseloadsMock },
      { scenario: 'Azure AD / Entra ID users', user: azureUserMock },
      { scenario: 'external users', user: externalUserMock },
      { scenario: 'probation users', user: probationUserMock },
    ])('should not be flagged to $scenario', async ({ user }) => {
      res.locals.user = user

      await expect(middleware(req, res, next)).resolves.toBeUndefined()

      expect(permissionsService.checkHighProfilePrisonerStatus).toHaveBeenCalledWith(prisonerNumber)
      expect(next).toHaveBeenCalledWith()
      expect(res.locals.isHighProfilePrisoner).toBe(false)
      expect(res.locals.isHighProfilePrisonerOutsideCaseloads).toBe(false)
    })
  })

  it.each([new BadRequest(), new InternalServerError()])(
    'should propagate $message from the permissions api to prevent inadvertent access',
    async error => {
      permissionsService.checkHighProfilePrisonerStatus.mockRejectedValue(error)

      await expect(middleware(req, res, next)).rejects.toThrow(error.message)

      expect(permissionsService.checkHighProfilePrisonerStatus).toHaveBeenCalledWith(prisonerNumber)
      expect(next).not.toHaveBeenCalled()
      expect(res.locals.isHighProfilePrisoner).toBeUndefined()
      expect(res.locals.isHighProfilePrisonerOutsideCaseloads).toBeUndefined()
    },
  )
})
