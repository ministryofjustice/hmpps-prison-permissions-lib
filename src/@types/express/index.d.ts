import type Prisoner from '../../data/hmppsPrisonerSearch/interfaces/Prisoner'
import type { HmppsUser } from '../../types/internal/user/HmppsUser'
import type { LocalsExtension } from '../../types/public/middleware'

export declare global {
  namespace Express {
    interface Request {
      middleware?: {
        /** Prisoner in context set by prisonerPermissionsGuard from prisoner-search */
        prisonerData?: Prisoner

        /** Used by prisonerPermissionsGuard if set */
        duplicatePrisonerData?: Prisoner[]
      }
    }

    interface Locals extends LocalsExtension {
      /** Current user set in HMPPS templated projects */
      user: HmppsUser
    }
  }
}
