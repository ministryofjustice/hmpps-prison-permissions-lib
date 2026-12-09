import type { ErrorRequestHandler, RequestHandler } from 'express'
import { SanitisedError } from '@ministryofjustice/hmpps-rest-client'

/**
 * Forbids access to high-profile prisoners by passing an error to the next request handler.
 * The `forbid` parameter determines whether access is blocked to all high-profile prisoners or just those outside of caseloads.
 *
 * Requires:
 * - `isHighProfilePrisoner` and `isHighProfilePrisonerOutsideCaseloads` to be set in `res.locals`
 *   (e.g. by isHighProfilePrisonerMiddleware)
 *
 * By default, passes a 404 Page Not Found error to the next request handler. This can be overridden with a custom `errorHandler`.
 * The error argument passed to it is the `forbid` argument of this guard.
 * Projects based on hmpps-template-typescript already depend on `http-errors`,
 * so could use the following to return 403 Forbidden:
 *
 * ```typescript
 * import { Forbidden } from 'http-errors'
 * const middleware = highProfilePrisonerGuard('any', {
 *   errorHandler: (_err, _req, _res, next) {
 *     logger.warn('High-profile prisoner not accessible')
 *     next(new Forbidden())
 *   }
 * })
 * ```
 */
export function highProfilePrisonerGuard(
  /** Should this middleware forbid only high-profile prisoners outside the user’s caseloads or any high-profile prisoner? */
  forbid: 'outside-caseloads' | 'any',
  {
    errorHandler = pageNotFound,
  }: {
    /** What should happen when forbidding access? Defaults to passing a 404 Page Not Found type error to the next request handler. */
    errorHandler?: ErrorRequestHandler
  } = {},
): RequestHandler {
  return (req, res, next) => {
    if (!('isHighProfilePrisoner' in res.locals && 'isHighProfilePrisonerOutsideCaseloads' in res.locals)) {
      throw new Error(
        'Usage error: requires res.locals.isHighProfilePrisoner and res.locals.isHighProfilePrisonerOutsideCaseloads to be set (can be set with isHighProfilePrisonerMiddleware)',
      )
    }

    if (
      (forbid === 'outside-caseloads' && res.locals.isHighProfilePrisonerOutsideCaseloads) ||
      (forbid === 'any' && res.locals.isHighProfilePrisoner)
    ) {
      errorHandler(forbid, req, res, next)
      return
    }

    next()
  }
}

type ErrorType = Parameters<typeof highProfilePrisonerGuard>[0]

/** Mimics an HMPPS REST api client returning a 404 */
const pageNotFound: ErrorRequestHandler = (_err: ErrorType, _req, _res, next): void => {
  const error = new SanitisedError('Page Not Found')
  error.responseStatus = 404
  next(error)
}
