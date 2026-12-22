import { TestScenarios } from '../../../../../../../testUtils/TestScenario'
import { deniedBaseCheckScenarios, grantedBaseCheckScenarios } from '../../../../baseCheck/BaseCheckScenarios'
import { PermissionCheckStatus } from '../../../../../../../types/internal/permissions/PermissionCheckStatus'
import { Role } from '../../../../../../../types/internal/user/Role'

const deniedScenarios: TestScenarios = deniedBaseCheckScenarios
  .withUserRoles([Role.CsraReviewEdit])
  .and(
    grantedBaseCheckScenarios
      .withoutUserRoles([Role.CsraReviewEdit])
      .withExpectedStatus(PermissionCheckStatus.ROLE_NOT_PRESENT),
  )

export const csraReviewEditScenarios = grantedBaseCheckScenarios
  .withUserRoles([Role.CsraReviewEdit])
  .and(deniedScenarios)
