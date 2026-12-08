/**
 * Used to track denied permissions with a `prisoner-permission-denied` event.
 * Compatible with `@ministryofjustice/hmpps-azure-telemetry` as-is.
 * Compatible with `applicationinsights` if a wrapper is made to match the interface.
 */
export interface TelemetryClient {
  trackEvent(name: string, attributes?: Record<string, string | number | boolean>): void
}
