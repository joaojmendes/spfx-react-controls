// Copied from sharepoint-mega-menu@95de470e src/utils/useUtils.ts.
// Only adaptation: the namespace members resolve to the SM1A/SM1B.2 ported
// utility modules inside this component folder; behavior preserved.
import * as React from 'react';
import type { IWorkspaceMenuUtils } from '../models/IWorkspaceMenuUtils';
import * as audience from '../utils/workspaceMenuAudience';
import * as authorization from '../utils/workspaceMenuAuthorization';
import * as brand from '../utils/workspaceMenuBrandResolver';
import * as breadcrumb from '../utils/workspaceMenuBreadcrumb';
import * as colors from '../utils/workspaceMenuColors';
import * as manager from '../utils/workspaceMenuManagerUtils';
import * as resourceAccess from '../utils/workspaceMenuResourceAccess';
import * as urlValidation from '../utils/workspaceMenuUrlValidation';

const workspaceMenuUtils: IWorkspaceMenuUtils = {
  audience,
  authorization,
  brand,
  breadcrumb,
  colors,
  manager,
  resourceAccess,
  urlValidation,
};

export const useUtils = (): IWorkspaceMenuUtils => React.useMemo(
  () => workspaceMenuUtils,
  [],
);