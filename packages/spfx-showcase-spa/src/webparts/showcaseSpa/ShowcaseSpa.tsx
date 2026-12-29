import * as React from 'react';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { SPFxControlsProvider } from '@spteck/spfx-react-controls/spfx';
import { SiteMegaMenu } from '@spteck/spfx-react-controls';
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
  // SM4: the real SiteMegaMenu control renders as the page header (same role
  // as the source application-customizer top placeholder); the showcase app
  // fills the remaining viewport height.
  const menuHeaderRef = React.useRef<HTMLDivElement>(null);
  const [menuHeaderHeight, setMenuHeaderHeight] = React.useState(0);

  React.useLayoutEffect(() => {
    const element = menuHeaderRef.current;
    if (!element || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      setMenuHeaderHeight(element.offsetHeight);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <SPFxControlsProvider
      context={context}
      applicationName={`spfx-showcase-spa-${context.instanceId}`}
    >
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
        <div ref={menuHeaderRef}>
          <SiteMegaMenu context={context} />
        </div>
        <ShowcaseApp
          applicationName={`spfx-react-controls-showcase-${context.instanceId}`}
          height={Math.max(0, availableHeight - menuHeaderHeight)}
          themeSource="sharepoint"
          securityTrimmedPermission={securityTrimmedPermission}
        />
      </div>
    </SPFxControlsProvider>
  );
};

ShowcaseSpa.displayName = 'ShowcaseSpa';
