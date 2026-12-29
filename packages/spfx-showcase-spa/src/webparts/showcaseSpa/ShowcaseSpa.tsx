import * as React from 'react';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { SPFxControlsProvider } from '@spteck/spfx-react-controls/spfx';
import type { SecurityTrimmedPermission } from '@spteck/spfx-react-controls';
import { ShowcaseApp } from 'spfx-react-controls-web/spa';
import { useAvailableViewportHeight } from './useAvailableViewportHeight';

export interface IShowcaseSpaProps {
  context: BaseComponentContext;
  hostElement: HTMLElement;
  securityTrimmedPermission: SecurityTrimmedPermission;
}

export const ShowcaseSpa: React.FC<IShowcaseSpaProps> = ({
  context,
  hostElement,
  securityTrimmedPermission,
}) => {
  const availableHeight = useAvailableViewportHeight(hostElement);

  return (
    <SPFxControlsProvider
      context={context}
      applicationName={`spfx-showcase-spa-${context.instanceId}`}
    >
      <ShowcaseApp
        applicationName={`spfx-react-controls-showcase-${context.instanceId}`}
        height={availableHeight}
        themeSource="sharepoint"
        securityTrimmedPermission={securityTrimmedPermission}
      />
    </SPFxControlsProvider>
  );
};

ShowcaseSpa.displayName = 'ShowcaseSpa';
