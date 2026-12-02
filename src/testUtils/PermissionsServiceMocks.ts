import type { PermissionsServiceInterface } from '../services/permissions/interfaces/PermissionsService'
import { prisonerMock } from './PrisonerMocks'

export const permissionsServiceMock = (): jest.Mocked<PermissionsServiceInterface> => ({
  getPrisonerPermissions: jest.fn(),
  getPrisonerDetails: jest.fn(prisonerNumber => Promise.resolve({ ...prisonerMock, prisonerNumber })),
})
