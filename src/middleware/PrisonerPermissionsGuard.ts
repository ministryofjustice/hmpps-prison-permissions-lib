import type { NextFunction, Request, Response } from 'express'
import type Prisoner from '../data/hmppsPrisonerSearch/interfaces/Prisoner'
import type { PermissionsServiceInterface } from '../services/permissions/interfaces/PermissionsService'
import PrisonerPermissionError from '../types/public/errors/PrisonerPermissionError'
import type { PrisonerPermission } from '../types/public/permissions/prisoner/PrisonerPermissions'
import { isGranted } from '../types/public/permissions/prisoner/PrisonerPermissionsUtils'
import { type GetPrisonerNumberFunction, getPrisonerNumberFrom } from './helpers/getPrisonerNumberFunction'

interface PermissionsGuardOptions {
  /**
   * Permissions that this request requires; when any are missing,
   * the request fails by passing a `PrisonerPermissionError` to the error handler.
   * Cannot be an empty list.
   */
  requestDependentOn: PrisonerPermission[]

  /**
   * An optional utility to retrieve the prisoner number from the request to be able to select the prisoner in context.
   * By default, looks in `req.params.prisonerNumber` or, failing that, in `req.query.prisonerNumber`
   */
  getPrisonerNumberFunction?: GetPrisonerNumberFunction
}

/**
 * Middleware to block access when a user is denied permissions on the given prisoner.
 */
export default function prisonerPermissionsGuard(
  permissionsService: PermissionsServiceInterface,
  { requestDependentOn, getPrisonerNumberFunction = getPrisonerNumberFrom }: PermissionsGuardOptions,
) {
  if (!requestDependentOn?.length) throw Error('Unprotected route, must provide at least one dependent permission')

  return async (req: Request, res: Response, next: NextFunction) => {
    const prisonerData = await getPrisonerData(req, permissionsService, getPrisonerNumberFunction)
    if (!prisonerData) return next(Error('Could not retrieve prisoner data'))

    /*
     * Currently avoiding adding a dependency on the hmpps-person-record API and will just check to
     * see if any duplicate prisoner records are present in the request middleware, which is up to the implementing
     * service to provide if they wish to support permission upgrades based on duplicate records.
     */
    const duplicateRecords = req.middleware?.duplicatePrisonerData || []

    const prisonerPermissions = permissionsService.getPrisonerPermissions({
      user: res.locals.user,
      prisoner: prisonerData,
      requestDependentOn,
      duplicateRecords,
    })

    const deniedPermissions = requestDependentOn.filter(permission => !isGranted(permission, prisonerPermissions))

    if (deniedPermissions.length) return next(new PrisonerPermissionError('Denied permissions', deniedPermissions))

    req.middleware = { ...req.middleware, prisonerData }
    res.locals.prisonerPermissions = prisonerPermissions
    return next()
  }
}

async function getPrisonerData(
  req: Request,
  permissionsService: PermissionsServiceInterface,
  getPrisonerNumberFunction: GetPrisonerNumberFunction,
): Promise<Prisoner | undefined> {
  if (req.middleware?.prisonerData) {
    return req.middleware.prisonerData
  }
  const prisonerNumber = getPrisonerNumberFunction(req)
  return prisonerNumber ? permissionsService.getPrisonerDetails(prisonerNumber) : undefined
}
