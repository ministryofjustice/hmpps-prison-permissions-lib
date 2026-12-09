import type Prisoner from './Prisoner'

export interface PrisonerSearchClientInterface {
  /** Get a prisoner’s details */
  getPrisonerDetails(prisonerNumber: string): Promise<Prisoner>
}
