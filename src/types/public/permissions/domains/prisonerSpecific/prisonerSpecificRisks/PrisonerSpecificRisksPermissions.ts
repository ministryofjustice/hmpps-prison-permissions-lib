export enum PrisonerSpecificRisksPermission {
  edit_csra_assessment = 'prisoner:csra-assessment:edit',
  edit_csra_review = 'prisoner:csra-review:edit',
  read_csra_rating = 'prisoner:csra-rating:read',
  read_csra_assessment_history = 'prisoner:csra-assessment-history:read',
}

export type PrisonerSpecificRisksPermissions = Record<PrisonerSpecificRisksPermission, boolean>
