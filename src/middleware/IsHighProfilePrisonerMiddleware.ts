import type { RequestHandler } from 'express'
import type { PermissionsServiceInterface } from '../services/permissions/interfaces/PermissionsService'

/**
 * Sets `res.locals` flags for high-profile prisoners:
 * - `isHighProfilePrisoner` is true when the prisoner in the request is high-profile.
 * - `isHighProfilePrisonerOutsideCaseloads` is true when the prisoner in the request is high-profile,
 *   still in prison, but not in user’s caseloads. Always false for non-prison users.
 *
 * Requires:
 * - the permissions api to be configured in the service.
 * - `req.middleware.prisonerData` to be set to the prisoner in question (e.g. by prisonerPermissionsGuard)
 */
export function isHighProfilePrisonerMiddleware(permissionsService: PermissionsServiceInterface): RequestHandler {
  return async (req, res, next) => {
    if (!req.middleware?.prisonerData?.prisonerNumber) {
      throw new Error('Usage error: requires req.middleware.prisonerData (can be set with prisonerPermissionsGuard)')
    }

    const { user } = res.locals
    const { prisonerNumber, prisonId } = req.middleware.prisonerData

    res.locals.isHighProfilePrisoner = await permissionsService.checkHighProfilePrisonerStatus(prisonerNumber)

    res.locals.isHighProfilePrisonerOutsideCaseloads = false
    if (
      res.locals.isHighProfilePrisoner &&
      user.authSource === 'nomis' &&
      prisonId &&
      prisonId !== 'TRN' &&
      prisonId !== 'OUT'
    ) {
      const inCaseLoads = user.caseLoads.some(caseLoad => caseLoad.caseLoadId === prisonId)
      res.locals.isHighProfilePrisonerOutsideCaseloads = !inCaseLoads
    }

    next()
  }
}
