import * as React from 'react';

import fallbackIcon from '../assets/microsoft-365.svg';
import microsoft365 from '../assets/microsoft-365.svg';
import microsoftBookings from '../assets/microsoft-bookings.svg';
import microsoftClipchamp from '../assets/microsoft-clipchamp.svg';
import microsoftCopilot from '../assets/microsoft-copilot.svg';
import microsoftDynamics from '../assets/microsoft-dynamics.svg';
import microsoftExchange from '../assets/microsoft-exchange.svg';
import microsoftForms from '../assets/microsoft-forms.svg';
import microsoftOneDrive from '../assets/microsoft-onedrive.svg';
import microsoftPlanner from '../assets/microsoft-planner.svg';
import microsoftPowerApps from '../assets/microsoft-power-apps.svg';
import microsoftProject from '../assets/microsoft-project.svg';
import microsoftPurview from '../assets/microsoft-purview.svg';
import microsoftSharePoint from '../assets/microsoft-sharepoint.svg';
import microsoftStream from '../assets/microsoft-stream.svg';
import microsoftSway from '../assets/microsoft-sway.svg';
import microsoftTeams from '../assets/microsoft-teams.svg';
import powerApps from '../assets/power-apps.svg';
import powerBi from '../assets/power-bi.svg';
import windowsDefender from '../assets/windows-defender.svg';
import { useM365ServiceHealthWidgetStyles } from '../useM365ServiceHealthWidgetStyles';

interface IServiceIconProps {
  service: string;
  size?: number;
}

const serviceIconMap: Record<string, string> = {
  'Exchange Online': microsoftExchange,
  'Microsoft Entra': microsoft365,
  'Microsoft 365 suite': microsoft365,
  'SharePoint Online': microsoftSharePoint,
  'Dynamics 365 Apps': microsoftDynamics,
  'Mobile Device Management for Office 365': windowsDefender,
  Planner: microsoftPlanner,
  Sway: microsoftSway,
  'Power BI': powerBi,
  'OneDrive for Business': microsoftOneDrive,
  'Microsoft Teams': microsoftTeams,
  'Microsoft Bookings': microsoftBookings,
  'Microsoft 365 for the web': microsoft365,
  'Microsoft 365 apps': microsoft365,
  'Power Apps': microsoftPowerApps,
  'Power Apps in Microsoft 365': powerApps,
  'Microsoft Power Automate': powerApps,
  'Microsoft Power Automate in Microsoft 365': powerApps,
  'Microsoft Forms': microsoftForms,
  'Microsoft Defender XDR': windowsDefender,
  'Project for the web': microsoftProject,
  'Microsoft Stream': microsoftStream,
  'Microsoft Viva': microsoft365,
  'Power Platform': microsoftPowerApps,
  'Microsoft Copilot (Microsoft 365)': microsoftCopilot,
  'Microsoft Purview': microsoftPurview,
  'Microsoft Clipchamp': microsoftClipchamp,
};

export const M365_SERVICE_HEALTH_SERVICES = Object.keys(serviceIconMap);

function getServiceImage(service: string): string {
  return serviceIconMap[service] ?? fallbackIcon;
}

export const ServiceIcon: React.FC<IServiceIconProps> = ({ service, size = 24 }) => {
  const styles = useM365ServiceHealthWidgetStyles();

  return <img src={getServiceImage(service)} alt={service} width={size} height={size} className={styles.serviceIcon} />;
};
