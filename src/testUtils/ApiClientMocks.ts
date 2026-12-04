import type { PermissionsClientInterface } from '../data/hmppsPermissions/interfaces/Client'
import type { PrisonerSearchClientInterface } from '../data/hmppsPrisonerSearch/interfaces/Client'
import { prisonerMock } from './PrisonerMocks'

export const permissionsClientMock = (): jest.Mocked<PermissionsClientInterface> => ({
  checkHighProfilePrisonerStatus: jest.fn().mockResolvedValue(false),
  checkHighProfilePrisonerStatuses: jest.fn().mockResolvedValue(new Set()),
})

export const prisonerSearchClientMock = (): jest.Mocked<PrisonerSearchClientInterface> => ({
  getPrisonerDetails: jest.fn().mockResolvedValue(prisonerMock),
})
