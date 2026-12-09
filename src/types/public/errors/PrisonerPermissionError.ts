import type { PrisonerPermission } from '../permissions/prisoner/PrisonerPermissions'

/**
 * An error to indicate that a user was denied some prisoner permissions.
 * Should be treated like a 403 Forbidden HTTP status.
 */
export default class PrisonerPermissionError extends Error {
  public readonly status = 403

  public deniedPermissionChecks: PrisonerPermission[]

  constructor(message = 'Access not permitted', failedPermissionChecks: PrisonerPermission[] = []) {
    super(message)
    this.deniedPermissionChecks = failedPermissionChecks
  }
}
