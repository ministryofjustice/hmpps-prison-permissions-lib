import { TestScenarios } from '../../../../../../../testUtils/TestScenario'
import { deniedBaseCheckScenarios, grantedBaseCheckScenarios } from '../../../../baseCheck/BaseCheckScenarios'
import { PermissionCheckStatus } from '../../../../../../../types/internal/permissions/PermissionCheckStatus'
import { Role } from '../../../../../../../types/internal/user/Role'

const deniedScenarios: TestScenarios = deniedBaseCheckScenarios
  .withUserRoles([Role.CsraAssessmentEdit])
  .and(
    grantedBaseCheckScenarios
      .withoutUserRoles([Role.CsraAssessmentEdit])
      .withExpectedStatus(PermissionCheckStatus.ROLE_NOT_PRESENT),
  )

export const csraAssessmentEditScenarios = grantedBaseCheckScenarios
  .withUserRoles([Role.CsraAssessmentEdit])
  .and(deniedScenarios)
