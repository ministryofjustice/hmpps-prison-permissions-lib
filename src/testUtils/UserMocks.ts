import type { PrisonUser } from '../types/internal/user/HmppsUser'
import { Role } from '../types/internal/user/Role'
import { caseLoadMock } from './CaseloadMocks'

export const prisonUserMock: PrisonUser = {
  authSource: 'nomis',
  username: 'PRISON_USER_MOCK',
  userId: '1A',
  staffId: 1111,
  name: 'JOHN SMITH',
  displayName: 'John Smith',
  caseLoads: [caseLoadMock],
  activeCaseLoadId: caseLoadMock.caseLoadId,
  userRoles: [Role.Prison],
  keyWorkerAtPrisons: {},
}
