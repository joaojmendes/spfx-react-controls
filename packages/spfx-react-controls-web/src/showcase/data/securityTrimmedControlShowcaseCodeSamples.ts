export const securityTrimmedControlBasicCode = `import { SPPermission } from '@microsoft/sp-page-context';
import {
  PermissionLevel,
  SecurityTrimmedControl,
} from '@spteck/spfx-react-controls';

<SecurityTrimmedControl
  level={PermissionLevel.currentWeb}
  permissions={[SPPermission.manageWeb]}
  showLoadingAnimation
  noPermissionsControl={<ReadOnlyNotice />}
>
  <SiteAdministrationPanel />
</SecurityTrimmedControl>;`;

