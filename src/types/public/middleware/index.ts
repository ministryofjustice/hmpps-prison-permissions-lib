import type { PrisonerPermissions } from '../permissions/prisoner/PrisonerPermissions'

export type { default as prisonerPermissionsGuard } from '../../../middleware/PrisonerPermissionsGuard'
export type { isHighProfilePrisonerMiddleware } from '../../../middleware/IsHighProfilePrisonerMiddleware'
export type { highProfilePrisonerGuard } from '../../../middleware/HighProfilePrisonerGuard'
export type { GetPrisonerNumberFunction } from '../../../middleware/helpers/getPrisonerNumberFunction'

/**
 * Properties set on the express response locals by middleware in this library
 *
 * Usage:
 * ```typescript
 * export declare global {
 *   namespace Express {
 *     interface Locals extends LocalsExtension { … }
 *   }
 * }
 * ```
 */
export interface LocalsExtension {
  /**
   * User’s permissions for the prisoner in context.
   * Set by `prisonerPermissionsGuard` middleware.
   */
  prisonerPermissions?: PrisonerPermissions

  /** Set to true by `isHighProfilePrisonerMiddleware` when the prisoner in the request is high-profile. */
  isHighProfilePrisoner?: boolean
  /**
   * Set to true by `isHighProfilePrisonerMiddleware` is true when the prisoner in the request is high-profile,
   * still in prison, but not in user’s caseloads. Always false for non-prison users.
   */
  isHighProfilePrisonerOutsideCaseloads?: boolean
}
