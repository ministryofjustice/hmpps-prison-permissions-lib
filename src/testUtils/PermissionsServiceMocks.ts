import type { PermissionsServiceInterface } from '../services/permissions/interfaces/PermissionsService'
import { permissionsClientMock, prisonerSearchClientMock } from './ApiClientMocks'

export const permissionsServiceMock = (): jest.Mocked<PermissionsServiceInterface> => ({
  getPrisonerPermissions: jest.fn(),
  ...permissionsClientMock(),
  ...prisonerSearchClientMock(),
})
