import { PrisonerBasePermission } from '../../types/public/permissions/prisoner/PrisonerPermissions'
import { scenarioTest, scenarioTests } from '../../testUtils/TestScenario'
import { PersonSentenceCalculationPermission } from '../../types/public/permissions/domains/sentenceAndOffence/personSentenceCalculation/PersonSentenceCalculationPermissions'
import { baseCheckScenarios } from './scenarios/baseCheck/BaseCheckScenarios'
import { sentenceCalculationEditScenarios } from './scenarios/domains/sentenceAndOffence/personSentenceCalculation/SentenceCalculationEditScenarios'
import { sentenceCalculationEditAdjustmentScenarios } from './scenarios/domains/sentenceAndOffence/personSentenceCalculation/SentenceCalculationEditAdjustmentScenarios'
import { prisonerMoneyReadScenarios } from './scenarios/domains/prisonerSpecific/prisonerMoney/PrisonerMoneyReadScenarios'
import { prisonerAdjudicationsReadPrisonerProfileScenarios } from './scenarios/domains/prisonerSpecific/prisonerAdjudications/PrisonerAdjudicationsReadScenarios'
import { PrisonerAdjudicationsPermission } from '../../types/public/permissions/domains/prisonerSpecific/prisonerAdjudications/PrisonerAdjudicationsPermissions'
import { CaseNotesPermission } from '../../types/public/permissions/domains/person/caseNotes/CaseNotesPermissions'
import { XRayBodyScansPermission } from '../../types/public/permissions/domains/person/xRayBodyScans/XRayBodyScansPermissions'
import { xrbsReadAndEditScenarios } from './scenarios/domains/person/xRayBodyScans/XRBSReadAndEditScenarios'
import { personPrisonCategoryEditScenarios } from './scenarios/domains/prisonerSpecific/personPrisonCategory/PersonPrisonCategoryEditScenarios'
import { PersonPrisonCategoryPermission } from '../../types/public/permissions/domains/prisonerSpecific/personPrisonCategory/PersonPrisonCategoryPermissions'
import { PrisonerIncentivesPermission } from '../../types/public/permissions/domains/prisonerSpecific/prisonerIncentives/PrisonerIncentivesPermissions'
import { prisonerVisitsAndVisitorsReadScenarios } from './scenarios/domains/runningAPrison/prisonerVisitsAndVisitors/PrisonerVisitsAndVisitorsReadScenarios'
import { PrisonerVisitsAndVisitorsPermission } from '../../types/public/permissions/domains/runningAPrison/prisonerVisitsAndVisitors/PrisonerVisitsAndVisitorsPermissions'
import { caseNotesReadAndEditScenarios } from './scenarios/domains/person/caseNotes/CaseNotesReadAndEditScenarios'
import { sensitiveCaseNotesReadScenarios } from './scenarios/domains/person/caseNotes/SensitiveCaseNotesReadScenarios'
import { sensitiveCaseNotesDeleteScenarios } from './scenarios/domains/person/caseNotes/SensitiveCaseNotesDeleteScenarios'
import { sensitiveCaseNotesEditScenarios } from './scenarios/domains/person/caseNotes/SensitiveCaseNotesEditScenarios'
import { PrisonerMoneyPermission } from '../../types/public/permissions/domains/prisonerSpecific/prisonerMoney/PrisonerMoneyPermissions'
import { PrisonerSchedulePermission } from '../../types/public/permissions/domains/prisonerSpecific/prisonerSchedule/PrisonerSchedulePermissions'
import { useOfForceEditScenarios } from './scenarios/domains/prisonerSpecific/useOfForce/UseOfForceEditScenarios'
import { UseOfForcePermission } from '../../types/public/permissions/domains/prisonerSpecific/useOfForce/UseOfForcePermissions'
import { prisonerAppointmentEditScenarios } from './scenarios/domains/prisonerSpecific/prisonerSchedule/PrisonerAppointmentEditScenarios'
import { prisonerActivityEditScenarios } from './scenarios/domains/prisonerSpecific/prisonerSchedule/PrisonerActivityEditScenarios'
import { PathfinderPermission } from '../../types/public/permissions/domains/security/pathfinder/PathfinderPermissions'
import { SOCPermission } from '../../types/public/permissions/domains/security/soc/SOCPermissions'
import { ProbationDocumentsPermission } from '../../types/public/permissions/domains/probation/probationDocuments/ProbationDocumentsPermissions'
import { PersonInterventionsPermission } from '../../types/public/permissions/domains/interventions/personInterventions/PersonInterventionsPermissions'
import { PrisonerAlertsPermission } from '../../types/public/permissions/domains/prisonerSpecific/prisonerAlerts/PrisonerAlertsPermissions'
import { PrisonerBaseLocationPermission } from '../../types/public/permissions/domains/runningAPrison/prisonerBaseLocation/PrisonerBaseLocationPermissions'
import { CorePersonRecordPermission } from '../../types/public/permissions/domains/person/corePersonRecord/CorePersonRecordPermissions'
import { prisonerProfileEditCheckScenarios } from './scenarios/shared/PrisonerProfileEditCheckScenarios'
import { PersonHealthAndMedicationPermission } from '../../types/public/permissions/domains/person/personHealthAndMedication/PersonHealthAndMedicationPermissions'
import { PersonProtectedCharacteristicsPermission } from '../../types/public/permissions/domains/person/personProtectedCharacteristics/PersonProtectedCharacteristicsPermissions'
import { PersonalRelationshipsPermission } from '../../types/public/permissions/domains/person/personalRelationships/PersonalRelationshipsPermissions'
import { PersonCommunicationNeedsPermission } from '../../types/public/permissions/domains/personPlanAndNeeds/personCommunicationNeeds/PersonCommunicationNeedsPermissions'
import { prisonerProfileSensitiveEditCheckScenarios } from './scenarios/shared/PrisonerProfileSensitiveEditCheckScenarios'
import { prisonerAlertsEditScenarios } from './scenarios/domains/prisonerSpecific/prisonerAlerts/PrisonerAlertsEditScenarios'
import { probationDocumentsReadScenarios } from './scenarios/domains/probation/probationDocuments/ProbationDocumentsReadScenarios'
import { locationDetailsAndHistoryReadScenarios } from './scenarios/domains/runningAPrison/prisonerBaseLocation/LocationDetailsAndHistoryReadScenarios'
import { moveCellScenarios } from './scenarios/domains/runningAPrison/prisonerBaseLocation/MoveCellScenarios'
import { pathfinderReadScenarios } from './scenarios/domains/security/pathfinder/PathfinderReadScenarios'
import { pathfinderEditScenarios } from './scenarios/domains/security/pathfinder/PathfinderEditScenarios'
import { socReadScenarios } from './scenarios/domains/security/soc/SOCReadScenarios'
import { socEditScenarios } from './scenarios/domains/security/soc/SOCEditScenarios'
import { dietReadScenarios } from './scenarios/domains/person/personHealthAndMedication/dietRead/DietReadScenarios'
import { dietEditScenarios } from './scenarios/domains/person/personHealthAndMedication/dietEdit/DietEditScenarios'
import { photoReadScenarios } from './scenarios/domains/person/corePersonRecord/PhotoReadScenarios'
import { Role } from '../../types/internal/user/Role'
import inActiveCaseLoadAndUserHasSomeRolesFromScenarios from './scenarios/shared/InActiveCaseLoadAndUserHasSomeRolesFromScenarios'
import { inUsersCaseLoadScenarios } from './scenarios/shared/InUsersCaseLoadScenarios'
import { PrisonerSpecificRisksPermission } from '../../types/public/permissions/domains/prisonerSpecific/prisonerSpecificRisks/PrisonerSpecificRisksPermissions'
import { incentiveLevelHistoryReadScenarios } from './scenarios/domains/prisonerSpecific/prisonerIncentives/IncentiveLevelHistoryReadScenarios'
import { csraAssessmentHistoryReadScenarios } from './scenarios/domains/prisonerSpecific/prisonerSpecificRisks/CsraAssessmentHistoryReadScenarios'
import { csraAssessmentEditScenarios } from './scenarios/domains/prisonerSpecific/prisonerSpecificRisks/CsraAssessmentEditScenarios'
import { csraReviewEditScenarios } from './scenarios/domains/prisonerSpecific/prisonerSpecificRisks/CsraReviewEditScenarios'
import { PrisonerMovesPermission } from '../../types/public/permissions/domains/runningAPrison/prisonerMoves/PrisonerMovesPermissions'
import baseCheckAndUserHasRoleScenarios from './scenarios/shared/BaseCheckAndUserHasRoleScenarios'
import { contactsReadCheckScenarios } from './scenarios/shared/contactsReadCheckScenarios'
import { PrisonerPropertyPermission } from '../../types/public/permissions/domains/runningAPrison/prisonerProperty/PrisonerPropertyPermissions'
import { readPropertyOverviewScenarios } from './scenarios/domains/runningAPrison/prisonerProperty/ReadPropertyOverviewScenarios'
import { readPropertyDetailsScenarios } from './scenarios/domains/runningAPrison/prisonerProperty/ReadPropertyDetailsScenarios'

/**
 * Please contact #connect-dps-devs if any of these tests break
 * due to permissions changes since this will affect the Prisoner Profile.
 */
describe('Prisoner Profile Contract Tests', () => {
  describe('Base check', () => {
    scenarioTests<PrisonerBasePermission>({ [PrisonerBasePermission.read]: baseCheckScenarios })
  })

  describe('Domains', () => {
    describe('Interventions', () => {
      describe('Person Interventions', () => {
        scenarioTests<PersonInterventionsPermission>({
          [PersonInterventionsPermission.read_csip]: inUsersCaseLoadScenarios,
          [PersonInterventionsPermission.edit_csip]: inUsersCaseLoadScenarios,
        })
      })
    })

    describe('Person', () => {
      describe('Case Notes', () => {
        scenarioTests<CaseNotesPermission>({
          [CaseNotesPermission.read]: caseNotesReadAndEditScenarios,
          [CaseNotesPermission.edit]: caseNotesReadAndEditScenarios,
          [CaseNotesPermission.read_sensitive]: sensitiveCaseNotesReadScenarios,
          [CaseNotesPermission.delete_sensitive]: sensitiveCaseNotesDeleteScenarios,
          [CaseNotesPermission.edit_sensitive]: sensitiveCaseNotesEditScenarios,
        })
      })

      describe('X-ray Body Scans', () => {
        scenarioTests<XRayBodyScansPermission>({
          [XRayBodyScansPermission.read_scans]: xrbsReadAndEditScenarios,
          [XRayBodyScansPermission.edit_scans]: xrbsReadAndEditScenarios,
        })
      })

      describe('Core Person Record', () => {
        scenarioTests<CorePersonRecordPermission>({
          [CorePersonRecordPermission.read_physical_characteristics]: inUsersCaseLoadScenarios,
          [CorePersonRecordPermission.edit_physical_characteristics]: prisonerProfileEditCheckScenarios,
          [CorePersonRecordPermission.read_photo]: photoReadScenarios,
          [CorePersonRecordPermission.edit_photo]: inActiveCaseLoadAndUserHasSomeRolesFromScenarios([
            Role.PrisonerProfileSensitiveEdit,
            Role.PrisonerProfilePhotoUpload,
          ]),
          [CorePersonRecordPermission.read_place_of_birth]: inUsersCaseLoadScenarios,
          [CorePersonRecordPermission.edit_place_of_birth]: prisonerProfileSensitiveEditCheckScenarios,
          [CorePersonRecordPermission.read_military_history]: baseCheckScenarios,
          [CorePersonRecordPermission.edit_military_history]: prisonerProfileEditCheckScenarios,
          [CorePersonRecordPermission.read_name_and_aliases]: baseCheckScenarios,
          [CorePersonRecordPermission.edit_name_and_aliases]: prisonerProfileSensitiveEditCheckScenarios,
          [CorePersonRecordPermission.read_date_of_birth]: baseCheckScenarios,
          [CorePersonRecordPermission.edit_date_of_birth]: prisonerProfileSensitiveEditCheckScenarios,
          [CorePersonRecordPermission.read_address]: baseCheckScenarios,
          [CorePersonRecordPermission.edit_address]: prisonerProfileSensitiveEditCheckScenarios,
          [CorePersonRecordPermission.read_nationality]: inUsersCaseLoadScenarios,
          [CorePersonRecordPermission.edit_nationality]: prisonerProfileSensitiveEditCheckScenarios,
          [CorePersonRecordPermission.read_identifiers]: baseCheckScenarios,
          [CorePersonRecordPermission.edit_identifiers]: prisonerProfileSensitiveEditCheckScenarios,
          [CorePersonRecordPermission.read_phone_numbers]: inUsersCaseLoadScenarios,
          [CorePersonRecordPermission.edit_phone_numbers]: prisonerProfileSensitiveEditCheckScenarios,
          [CorePersonRecordPermission.read_email_addresses]: inUsersCaseLoadScenarios,
          [CorePersonRecordPermission.edit_email_addresses]: prisonerProfileSensitiveEditCheckScenarios,
          [CorePersonRecordPermission.read_distinguishing_marks]: inUsersCaseLoadScenarios,
          [CorePersonRecordPermission.edit_distinguishing_marks]: prisonerProfileSensitiveEditCheckScenarios,
        })
      })

      describe('Person Protected Characteristics', () => {
        scenarioTests<PersonProtectedCharacteristicsPermission>({
          [PersonProtectedCharacteristicsPermission.read_sexual_orientation]: inUsersCaseLoadScenarios,
          [PersonProtectedCharacteristicsPermission.edit_sexual_orientation]:
            prisonerProfileSensitiveEditCheckScenarios,
          [PersonProtectedCharacteristicsPermission.read_religion_and_belief]: inUsersCaseLoadScenarios,
          [PersonProtectedCharacteristicsPermission.edit_religion_and_belief]: prisonerProfileEditCheckScenarios,
          [PersonProtectedCharacteristicsPermission.read_ethnicity]: baseCheckScenarios,
          [PersonProtectedCharacteristicsPermission.edit_ethnicity]: prisonerProfileSensitiveEditCheckScenarios,
        })
      })

      describe('Person Health And Medication', () => {
        scenarioTests<PersonHealthAndMedicationPermission>({
          [PersonHealthAndMedicationPermission.read_pregnancy]: baseCheckScenarios,
          [PersonHealthAndMedicationPermission.edit_pregnancy]: prisonerProfileEditCheckScenarios,
          [PersonHealthAndMedicationPermission.read_smoker]: inUsersCaseLoadScenarios,
          [PersonHealthAndMedicationPermission.edit_smoker]: prisonerProfileEditCheckScenarios,
          [PersonHealthAndMedicationPermission.read_diet]: dietReadScenarios,
          [PersonHealthAndMedicationPermission.edit_diet]: dietEditScenarios,
        })
      })

      describe('Personal Relationships', () => {
        scenarioTest(PersonalRelationshipsPermission.read_number_of_children, inUsersCaseLoadScenarios)
        scenarioTest(PersonalRelationshipsPermission.edit_number_of_children, prisonerProfileEditCheckScenarios)
        scenarioTest(PersonalRelationshipsPermission.read_domestic_status, inUsersCaseLoadScenarios)
        scenarioTest(PersonalRelationshipsPermission.edit_domestic_status, prisonerProfileEditCheckScenarios)
        scenarioTest(PersonalRelationshipsPermission.read_emergency_contacts, inUsersCaseLoadScenarios)
        scenarioTest(
          PersonalRelationshipsPermission.edit_emergency_contacts,
          prisonerProfileSensitiveEditCheckScenarios,
        )
        scenarioTest(PersonalRelationshipsPermission.read_contacts, contactsReadCheckScenarios)
      })
    })

    describe('Person Plan and Needs', () => {
      describe('Person Communication Needs', () => {
        scenarioTests<PersonCommunicationNeedsPermission>({
          [PersonCommunicationNeedsPermission.read_language]: inUsersCaseLoadScenarios,
          [PersonCommunicationNeedsPermission.edit_language]: prisonerProfileEditCheckScenarios,
        })
      })
    })

    describe('Prisoner Specific', () => {
      describe('Person Prison Category', () => {
        scenarioTests<PersonPrisonCategoryPermission>({
          [PersonPrisonCategoryPermission.read]: baseCheckScenarios,
          [PersonPrisonCategoryPermission.edit]: personPrisonCategoryEditScenarios,
        })
      })

      describe('Prisoner Adjudications', () => {
        scenarioTests<PrisonerAdjudicationsPermission>({
          [PrisonerAdjudicationsPermission.read]: prisonerAdjudicationsReadPrisonerProfileScenarios,
        })
      })

      describe('Prisoner Incentives', () => {
        scenarioTests<PrisonerIncentivesPermission>({
          [PrisonerIncentivesPermission.read_incentive_level]: baseCheckScenarios,
          [PrisonerIncentivesPermission.read_incentive_level_history]: incentiveLevelHistoryReadScenarios,
        })
      })

      describe('Prisoner Money', () => {
        scenarioTests<PrisonerMoneyPermission>({ [PrisonerMoneyPermission.read]: prisonerMoneyReadScenarios })
      })

      describe('Prisoner Schedule', () => {
        scenarioTests<PrisonerSchedulePermission>({
          [PrisonerSchedulePermission.read_schedule]: inUsersCaseLoadScenarios,
          [PrisonerSchedulePermission.edit_appointment]: prisonerAppointmentEditScenarios,
          [PrisonerSchedulePermission.edit_activity]: prisonerActivityEditScenarios,
        })
      })

      describe('Use of Force', () => {
        scenarioTests<UseOfForcePermission>({ [UseOfForcePermission.edit]: useOfForceEditScenarios })
      })

      describe('Prisoner Alerts', () => {
        scenarioTests<PrisonerAlertsPermission>({ [PrisonerAlertsPermission.edit]: prisonerAlertsEditScenarios })
      })

      describe('Prisoner Specific Risks', () => {
        scenarioTests<PrisonerSpecificRisksPermission>({
          [PrisonerSpecificRisksPermission.edit_csra_assessment]: csraAssessmentEditScenarios,
          [PrisonerSpecificRisksPermission.edit_csra_review]: csraReviewEditScenarios,
          [PrisonerSpecificRisksPermission.read_csra_rating]: baseCheckScenarios,
          [PrisonerSpecificRisksPermission.read_csra_assessment_history]: csraAssessmentHistoryReadScenarios,
        })
      })
    })

    describe('Probation', () => {
      describe('Probation Documents', () => {
        scenarioTests<ProbationDocumentsPermission>({
          [ProbationDocumentsPermission.read]: probationDocumentsReadScenarios,
        })
      })
    })

    describe('Running A Prison', () => {
      describe('Prisoner Visits and Visitors', () => {
        scenarioTests<PrisonerVisitsAndVisitorsPermission>({
          [PrisonerVisitsAndVisitorsPermission.read]: prisonerVisitsAndVisitorsReadScenarios,
        })
      })

      describe('Prisoner Base Location', () => {
        scenarioTests<PrisonerBaseLocationPermission>({
          [PrisonerBaseLocationPermission.read_location_details]: locationDetailsAndHistoryReadScenarios,
          [PrisonerBaseLocationPermission.read_location_history]: locationDetailsAndHistoryReadScenarios,
          [PrisonerBaseLocationPermission.move_cell]: moveCellScenarios,
        })
      })

      describe('Prisoner Moves', () => {
        scenarioTest(
          PrisonerMovesPermission.edit_temporary_absence,
          baseCheckAndUserHasRoleScenarios(Role.ExternalMovementsTemporaryAbsenceManagement),
        )
      })

      describe('Prisoner Property', () => {
        scenarioTest(PrisonerPropertyPermission.read_property_overview, readPropertyOverviewScenarios)
        scenarioTest(PrisonerPropertyPermission.read_property_details, readPropertyDetailsScenarios)
      })
    })

    describe('Security', () => {
      describe('Pathfinder', () => {
        scenarioTests<PathfinderPermission>({
          [PathfinderPermission.read]: pathfinderReadScenarios,
          [PathfinderPermission.edit]: pathfinderEditScenarios,
        })
      })

      describe('SOC', () => {
        scenarioTests<SOCPermission>({ [SOCPermission.read]: socReadScenarios, [SOCPermission.edit]: socEditScenarios })
      })
    })

    describe('Sentence / Offence', () => {
      describe('Person Sentence Calculation', () => {
        scenarioTests<PersonSentenceCalculationPermission>({
          [PersonSentenceCalculationPermission.read]: baseCheckScenarios,
          [PersonSentenceCalculationPermission.edit]: sentenceCalculationEditScenarios,
          [PersonSentenceCalculationPermission.edit_adjustments]: sentenceCalculationEditAdjustmentScenarios,
        })
      })
    })
  })
})
