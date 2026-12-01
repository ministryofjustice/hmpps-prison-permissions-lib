export interface HighProfilePrisonerRequest {
  prisonerNumbersToCheck: string[]
}

export interface HighProfilePrisonerResponse {
  highProfilePrisoners: string[]
}

export interface PermissionsClientInterface {
  checkHighProfilePrisonerStatus(prisonerNumber: string): Promise<boolean>
  checkHighProfilePrisonerStatuses(prisonerNumbersToCheck: string[]): Promise<Set<string>>
}
