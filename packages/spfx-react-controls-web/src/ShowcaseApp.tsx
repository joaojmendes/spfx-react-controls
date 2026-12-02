import * as React from 'react';
import { HashRouter } from 'react-router-dom';
import {
  Stack,
  type SecurityTrimmedPermission,
} from '@spteck/spfx-react-controls';
import { App } from './showcase/App';
import { WebThemeProvider } from './providers/WebThemeProvider';

export interface IShowcaseAppProps {
  applicationName?: string;
  className?: string;
  height?: number | string;
  style?: React.CSSProperties;
  themeSource?: 'web' | 'sharepoint';
  securityTrimmedPermission?: SecurityTrimmedPermission;
}

export const ShowcaseApp: React.FC<IShowcaseAppProps> = ({
  applicationName = 'spfx-react-controls-web',
  className,
  height = '100dvh',
  style,
  themeSource = 'web',
  securityTrimmedPermission,
}) => (
  <Stack
    width="100%"
    height={height}
    overflow="hidden"
    className={className}
    style={style}
  >
    <WebThemeProvider
      applicationName={applicationName}
      minHeight={height}
      themeSource={themeSource}
    >
      <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <App
          securityTrimmedPermission={securityTrimmedPermission}
          useLiveTeams={themeSource === 'sharepoint'}
        />
      </HashRouter>
    </WebThemeProvider>
  </Stack>
);

ShowcaseApp.displayName = 'ShowcaseApp';
