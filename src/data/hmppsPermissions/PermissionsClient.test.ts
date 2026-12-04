import type { ApiConfig, AuthenticationClient, SanitisedError } from '@ministryofjustice/hmpps-rest-client'
import PermissionsClient from './PermissionsClient'

jest.mock('@ministryofjustice/hmpps-rest-client') // mocks the REST client superclass

describe('Permissions REST client', () => {
  const logger = { info: jest.fn() } as unknown as jest.Mocked<typeof console>
  let permissionsClient: PermissionsClient

  beforeEach(() => {
    jest.resetAllMocks()

    permissionsClient = new PermissionsClient(logger, {} as ApiConfig, {} as AuthenticationClient)
  })

  it('should return false when given prisoner number is not for a high-profile prisoner', async () => {
    jest.mocked(permissionsClient.post).mockResolvedValue({ highProfilePrisoners: [] })

    await expect(permissionsClient.checkHighProfilePrisonerStatus('A1234AA')).resolves.toBe(false)
  })

  it('should return true when given prisoner number is for a high-profile prisoner', async () => {
    jest.mocked(permissionsClient.post).mockResolvedValue({ highProfilePrisoners: ['A1234AA'] })

    await expect(permissionsClient.checkHighProfilePrisonerStatus('A1234AA')).resolves.toBe(true)
  })

  it('should check an array of prisoner numbers returning a set', async () => {
    jest.mocked(permissionsClient.post).mockResolvedValue({ highProfilePrisoners: ['A1234BB', 'A1234CC'] })

    await expect(
      permissionsClient.checkHighProfilePrisonerStatuses(['A1234AA', 'A1234BB', 'A1234CC', 'A1234DD']),
    ).resolves.toEqual(new Set(['A1234BB', 'A1234CC']))
  })

  it('should not call api when array of prisoner numbers is empty', async () => {
    await expect(permissionsClient.checkHighProfilePrisonerStatuses([])).resolves.toEqual(new Set())

    expect(permissionsClient.post).not.toHaveBeenCalled()
  })

  it('should propagate errors from the api', async () => {
    // NB: since the rest client is entirely mocked, cannot throw a concrete SanitisedError instance
    jest.mocked(permissionsClient.post).mockRejectedValue({
      name: 'SanitisedError',
      message: 'Internal Server Error',
      responseStatus: 500,
    } satisfies SanitisedError)

    await expect(permissionsClient.checkHighProfilePrisonerStatus('A1234AA')).rejects.toEqual(
      expect.objectContaining({
        message: 'Internal Server Error',
        responseStatus: 500,
      }),
    )
    await expect(permissionsClient.checkHighProfilePrisonerStatuses(['A1234AA'])).rejects.toEqual(
      expect.objectContaining({
        message: 'Internal Server Error',
        responseStatus: 500,
      }),
    )
  })
})
