import type { NextFunction, Request, Response } from 'express'
import { highProfilePrisonerGuard } from './HighProfilePrisonerGuard'

describe('highProfilePrisonerGuard', () => {
  let req: Request
  let res: Response
  let next: NextFunction

  beforeEach(() => {
    req = {} as Request
    res = { locals: {} } as Response
    next = jest.fn() as NextFunction
  })

  const notHighProfile = {
    scenario: 'not high-profile',
    setup() {
      res.locals.isHighProfilePrisoner = false
      res.locals.isHighProfilePrisonerOutsideCaseloads = false
    },
  }
  const highProfileInCaseloads = {
    scenario: 'high-profile and in caseloads',
    setup() {
      res.locals.isHighProfilePrisoner = true
      res.locals.isHighProfilePrisonerOutsideCaseloads = false
    },
  }
  const highProfileOutsideCaseloads = {
    scenario: 'high-profile and outside caseloads',
    setup() {
      res.locals.isHighProfilePrisoner = true
      res.locals.isHighProfilePrisonerOutsideCaseloads = true
    },
  }

  describe.each([
    {
      scenario: 'forbidding access to high-profile prisoners outside caseloads',
      forbid: 'outside-caseloads' as const,
      allowed: [notHighProfile, highProfileInCaseloads],
      rejected: [highProfileOutsideCaseloads],
    },
    {
      scenario: 'forbidding access to all high-profile prisoners',
      forbid: 'any' as const,
      allowed: [notHighProfile],
      rejected: [highProfileInCaseloads, highProfileOutsideCaseloads],
    },
  ])('$scenario', ({ forbid, allowed, rejected }) => {
    describe.each(allowed)('when prisoner is $scenario', ({ setup }) => {
      beforeEach(setup)

      it('should defer to next request handler', () => {
        highProfilePrisonerGuard(forbid)(req, res, next)

        expect(next).toHaveBeenCalledWith()
      })
    })

    describe.each(rejected)('when prisoner is $scenario', ({ setup }) => {
      beforeEach(setup)

      it('should pass 404 to next request handler by default', () => {
        highProfilePrisonerGuard(forbid)(req, res, next)

        expect(next).toHaveBeenCalledWith(
          expect.objectContaining({
            message: 'Page Not Found',
            responseStatus: 404,
          }),
        )
      })

      it('should call error handler if provided', () => {
        const errorHandler = jest.fn()
        highProfilePrisonerGuard(forbid, { errorHandler })(req, res, next)

        expect(errorHandler).toHaveBeenCalledWith(forbid, expect.any(Object), expect.any(Object), expect.any(Function))
        expect(next).not.toHaveBeenCalled()
      })
    })
  })
})
