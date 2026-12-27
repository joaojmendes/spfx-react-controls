// Copied from sharepoint-mega-menu@95de470e src/models/IWorkspaceMenuUtils.ts.
// Only adaptation: import paths resolve to the SM1A/SM1B.2 ported utility
// modules inside this component folder.
import type * as audienceUtils from '../utils/workspaceMenuAudience';
import type * as authorizationUtils from '../utils/workspaceMenuAuthorization';
import type * as brandUtils from '../utils/workspaceMenuBrandResolver';
import type * as breadcrumbUtils from '../utils/workspaceMenuBreadcrumb';
import type * as colorUtils from '../utils/workspaceMenuColors';
import type * as managerUtils from '../utils/workspaceMenuManagerUtils';
import type * as resourceAccessUtils from '../utils/workspaceMenuResourceAccess';
import type * as urlValidationUtils from '../utils/workspaceMenuUrlValidation';

export interface IWorkspaceMenuUtils {
  audience: typeof audienceUtils;
  authorization: typeof authorizationUtils;
  brand: typeof brandUtils;
  breadcrumb: typeof breadcrumbUtils;
  colors: typeof colorUtils;
  manager: typeof managerUtils;
  resourceAccess: typeof resourceAccessUtils;
  urlValidation: typeof urlValidationUtils;
}