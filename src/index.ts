// Service layer:
export { default as PermissionsService } from './services/permissions/PermissionsService'

// Middleware:
export { default as prisonerPermissionsGuard } from './middleware/PrisonerPermissionsGuard'
export { isHighProfilePrisonerMiddleware } from './middleware/IsHighProfilePrisonerMiddleware'
export { highProfilePrisonerGuard } from './middleware/HighProfilePrisonerGuard'
export { getPrisonerNumberFrom, getPrisonerNumberFromPath } from './middleware/helpers/getPrisonerNumberFunction'

// View:
export { default as setupNunjucksPermissions } from './view/SetupNunjucksPermissions'

// Telemetry:
export type { TelemetryClient } from './types/public/telemetry/TelemetryClient'
