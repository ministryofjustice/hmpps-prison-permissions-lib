import { Role } from '../../../../../../../types/internal/user/Role'
import { matchBaseCheckAnd } from '../../../../../utils/PermissionCheckUtils'

const csraReviewEditCheck = matchBaseCheckAnd({
  atLeastOneRoleRequiredFrom: [Role.CsraReviewEdit],
})

export default csraReviewEditCheck
