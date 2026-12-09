export interface HighProfilePrisonerRequest {
  prisonerNumbersToCheck: string[]
}

export interface HighProfilePrisonerResponse {
  highProfilePrisoners: string[]
}

export interface PermissionsClientInterface {
  /** True when given prisoner number is for a high-profile prisoner */
  checkHighProfilePrisonerStatus(prisonerNumber: string): Promise<boolean>
  /** Returns a subset of prisoner numbers for high-profile prisoners (may be an empty set) */
  checkHighProfilePrisonerStatuses(prisonerNumbersToCheck: string[]): Promise<Set<string>>
}
