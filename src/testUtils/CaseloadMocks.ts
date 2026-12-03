import type CaseLoad from '../types/internal/user/CaseLoad'

export const mockCaseLoad = (caseLoadId: string, description: string, currentlyActive = false): CaseLoad => ({
  caseLoadId,
  description,
  type: 'INST',
  caseloadFunction: 'GENERAL',
  currentlyActive,
})

export const caseLoadMock = mockCaseLoad('MDI', 'Moorland (HMP & YOI)', true)
