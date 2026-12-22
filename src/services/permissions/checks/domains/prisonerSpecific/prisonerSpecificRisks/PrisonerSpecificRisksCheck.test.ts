import { PrisonerSpecificRisksPermission } from '../../../../../../types/public/permissions/domains/prisonerSpecific/prisonerSpecificRisks/PrisonerSpecificRisksPermissions'
import { scenarioTests } from '../../../../../../testUtils/TestScenario'
import { baseCheckScenarios } from '../../../baseCheck/BaseCheckScenarios'
import { csraAssessmentHistoryReadScenarios } from './csraRead/CsraAssessmentHistoryReadScenarios'
import { csraAssessmentEditScenarios } from './csraEdit/CsraAssessmentEditScenarios'
import { csraReviewEditScenarios } from './csraEdit/CsraReviewEditScenarios'

describe('Prisoner Specific Risks', () => {
  scenarioTests<PrisonerSpecificRisksPermission>({
    [PrisonerSpecificRisksPermission.edit_csra_assessment]: csraAssessmentEditScenarios,
    [PrisonerSpecificRisksPermission.edit_csra_review]: csraReviewEditScenarios,
    [PrisonerSpecificRisksPermission.read_csra_rating]: baseCheckScenarios,
    [PrisonerSpecificRisksPermission.read_csra_assessment_history]: csraAssessmentHistoryReadScenarios,
  })
})
