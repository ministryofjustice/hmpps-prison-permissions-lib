import type Prisoner from './Prisoner'

export interface PrisonerSearchClientInterface {
  getPrisonerDetails(prisonerNumber: string): Promise<Prisoner>
}
