export default interface Prisoner {
  prisonerNumber: string
  status: string
  inOutStatus?: 'IN' | 'OUT' | 'TRN'
  prisonId?: string
  restrictedPatient: boolean
  supportingPrisonId?: string
  previousPrisonId?: string
  previousPrisonLeavingDate?: string
  lastPrisonId?: string
  releaseDate?: string
}
