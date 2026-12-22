import { Role } from '../../../../../../../types/internal/user/Role'
import { matchBaseCheckAnd } from '../../../../../utils/PermissionCheckUtils'

const csraAssessmentEditCheck = matchBaseCheckAnd({
  atLeastOneRoleRequiredFrom: [Role.CsraAssessmentEdit],
})

export default csraAssessmentEditCheck
