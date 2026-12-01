import type { PrisonerSearchClientInterface } from '../data/hmppsPrisonerSearch/interfaces/Client'
import { prisonerMock } from './PrisonerMocks'

export const prisonerSearchClientMock = (): jest.Mocked<PrisonerSearchClientInterface> => ({
  getPrisonerDetails: jest.fn().mockResolvedValue(prisonerMock),
})
