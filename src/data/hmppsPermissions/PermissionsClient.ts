import { RestClient, ApiConfig, AuthenticationClient, asSystem } from '@ministryofjustice/hmpps-rest-client'
import type Logger from 'bunyan'
import type {
  HighProfilePrisonerRequest,
  HighProfilePrisonerResponse,
  PermissionsClientInterface,
} from './interfaces/Client'

export default class PermissionsClient extends RestClient implements PermissionsClientInterface {
  constructor(logger: Logger | Console, config: ApiConfig, authenticationClient: AuthenticationClient) {
    super('Permissions', config, logger, authenticationClient)
  }

  /** True when given prisoner number is for a high-profile prisoner */
  async checkHighProfilePrisonerStatus(prisonerNumber: string): Promise<boolean> {
    const highProfilePrisoners = await this.checkHighProfilePrisonerStatuses([prisonerNumber])
    return highProfilePrisoners.has(prisonerNumber)
  }

  /** Returns a subset of prisoner numbers for high-profile prisoners (may be an empty set) */
  async checkHighProfilePrisonerStatuses(prisonerNumbersToCheck: string[]): Promise<Set<string>> {
    if (!prisonerNumbersToCheck || prisonerNumbersToCheck.length === 0) {
      return new Set()
    }
    const statuses = await this.post<HighProfilePrisonerResponse>(
      {
        path: '/api/high-profile-prisoners',
        data: { prisonerNumbersToCheck } satisfies HighProfilePrisonerRequest,
      },
      asSystem(),
    )
    return new Set(statuses.highProfilePrisoners)
  }
}
