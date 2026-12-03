import { HmppsUser } from '../../types/internal/user/HmppsUser'
import Prisoner from '../../data/hmppsPrisonerSearch/interfaces/Prisoner'
import { PrisonerPermissions } from '../../types/public/permissions/prisoner/PrisonerPermissions'

export declare global {
  namespace Express {
    interface Request {
      middleware?: {
        prisonerData?: Prisoner
        duplicatePrisonerData?: Prisoner[]
      }
    }

    interface Locals {
      user: HmppsUser
      prisonerPermissions?: PrisonerPermissions

      /** Set to true by `isHighProfilePrisonerMiddleware` when the prisoner in the request is high-profile. */
      isHighProfilePrisoner?: boolean
      /**
       * Set to true by `isHighProfilePrisonerMiddleware` is true when the prisoner in the request is high-profile,
       * still in prison, but not in user’s caseloads. Always false for non-prison users.
       */
      isHighProfilePrisonerOutsideCaseloads?: boolean
    }
  }
}
