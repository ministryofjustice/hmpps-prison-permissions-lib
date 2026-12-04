import type { AzureADUser, BaseUser, ExternalUser, PrisonUser, ProbationUser } from '../types/internal/user/HmppsUser'
import { Role } from '../types/internal/user/Role'
import { caseLoadMock } from './CaseloadMocks'

const baseUserMock: Omit<BaseUser, 'authSource'> = {
  username: 'JSMITH_GEN',
  userId: '1111',
  name: 'JOHN SMITH',
  displayName: 'John Smith',
  userRoles: [],
  token: 'user-token-4719124',
}

export const prisonUserMock: PrisonUser = {
  authSource: 'nomis',
  ...baseUserMock,
  staffId: 1111,
  caseLoads: [caseLoadMock],
  activeCaseLoadId: caseLoadMock.caseLoadId,
  userRoles: [Role.Prison],
  keyWorkerAtPrisons: {},
}
export const azureUserMock: AzureADUser = { authSource: 'azuread', ...baseUserMock }
export const externalUserMock: ExternalUser = { authSource: 'external', ...baseUserMock }
export const probationUserMock: ProbationUser = { authSource: 'delius', ...baseUserMock }
