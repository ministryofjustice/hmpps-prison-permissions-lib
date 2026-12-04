import type { Request } from 'express'

/** Middleware helper function to get the prisoner number from the request */
export interface GetPrisonerNumberFunction {
  (req: Request): string | undefined
}

/**
 * Flexible middleware helper function to get the prisoner number from the request.
 * First tries `prisonerNumber` from params (ie. part of a path like `/prisoner/:prisonerNumber/details`).
 * Failing that, returns `prisonerNumber` from query string (if exactly one is set).
 * Does not fail when none is found.
 */
export function getPrisonerNumberFrom(req: Request): string | undefined {
  if (req.params?.prisonerNumber) {
    return req.params.prisonerNumber
  }
  if (typeof req.query?.prisonerNumber === 'string' && req.query.prisonerNumber) {
    return req.query.prisonerNumber
  }
  return undefined
}

/**
 * Middleware helper function to get the prisoner number from the request’s params,
 * ie. part of a path like `/prisoner/:prisonerNumber/details`.
 * Requires `req.params.prisonerNumber` to be set.
 */
export function getPrisonerNumberFromPath(req: Request): string {
  if (!req.params.prisonerNumber) {
    throw new Error('Usage error: `req.params.prisonerNumber` is missing')
  }
  return req.params.prisonerNumber
}
