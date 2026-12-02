export const fluentUIProviderBasicCode = `import * as React from 'react';
import {
  Button,
  Caption1,
  Portal,
  tokens,
  webDarkTheme,
  webLightTheme,
} from '@fluentui/react-components';
import {
  FluentUIProvider,
  Stack,
} from '@spteck/spfx-react-controls';

export function AppShell() {
  const [isDark, setIsDark] = React.useState(false);
  const [showPortalPreview, setShowPortalPreview] = React.useState(false);
  const theme = isDark ? webDarkTheme : webLightTheme;

  return (
    <FluentUIProvider
      theme={theme}
      applicationName="contoso-showcase"
      applyStylesToPortals={true}
      className="provider-portal-demo-scope"
      targetDocument={document}
    >
      <Button onClick={() => setIsDark((value) => !value)}>
        Toggle theme
      </Button>

      <div
        style={{
          overflow: 'hidden',
          borderRadius: 16,
          minHeight: 160,
          border: \`1px dashed \${tokens.colorNeutralStroke2}\`,
          padding: 16,
        }}
      >
        <Stack direction="vertical" gap="m" padding="l">
          <Caption1>
            This local block always sees the provider CSS variables declared by
            the provider root class.
          </Caption1>

          <div
            style={{
              background: 'var(--provider-showcase-panel-background, #fff4ce)',
              color: 'var(--provider-showcase-panel-foreground, #3b2000)',
              border: '2px solid var(--provider-showcase-panel-accent, #d97706)',
              borderRadius: tokens.borderRadiusXLarge,
              boxShadow:
                'var(--provider-showcase-panel-shadow, 0 10px 24px rgba(217,119,6,0.24))',
              padding: 16,
            }}
          >
            Provider root CSS variables are active here.
          </div>

          <Button
            appearance="primary"
            onClick={() => setShowPortalPreview((value) => !value)}
          >
            Toggle portal preview
          </Button>
        </Stack>
      </div>

      {showPortalPreview && (
        <Portal>
          <div style={{ position: 'fixed', right: 24, bottom: 24, width: 320 }}>
            <div
              style={{
                background: 'var(--provider-showcase-panel-background, #fff4ce)',
                color: 'var(--provider-showcase-panel-foreground, #3b2000)',
                border: '2px solid var(--provider-showcase-panel-accent, #d97706)',
                borderRadius: tokens.borderRadiusXLarge,
                boxShadow:
                  'var(--provider-showcase-panel-shadow, 0 10px 24px rgba(217,119,6,0.24))',
                padding: 16,
              }}
            >
              <Stack direction="vertical" gap="m">
                <Caption1>
                  With applyStylesToPortals enabled, this portal should match
                  the local block. When it is disabled, the fallback amber
                  styles show up because the provider root class is no longer
                  copied to the portal mount node.
                </Caption1>
                <Button onClick={() => setShowPortalPreview(false)}>
                  Close
                </Button>
              </Stack>
            </div>
          </div>
        </Portal>
      )}
    </FluentUIProvider>
  );
}`;

export const fluentUIProviderStackCode = `import {
  DefaultLocalizationProvider,
  LocalizationProvider,
  SPFxControlsProvider,
} from '@spteck/spfx-react-controls';

const locale = DefaultLocalizationProvider.detectLocaleFromCulture(
  this.context.pageContext.cultureInfo.currentUICultureName
);

export function Root() {
  return (
    <SPFxControlsProvider
      context={this.context}
      applicationName="contoso-spfx"
      applyStylesToPortals={true}
    >
      <LocalizationProvider locale={locale}>
        <App />
      </LocalizationProvider>
    </SPFxControlsProvider>
  );
}`;

export const fluentUIProviderTargetDocumentCode = `import * as React from 'react';
import * as ReactDOM from 'react-dom';
import { webLightTheme } from '@fluentui/react-components';
import { FluentUIProvider } from '@spteck/spfx-react-controls';

export function EmbeddedView() {
  const iframeRef = React.useRef<HTMLIFrameElement>(null);
  const iframeDocument = iframeRef.current?.contentWindow?.document;

  return (
    <>
      <iframe ref={iframeRef} title="Preview host" />

      {iframeDocument &&
        ReactDOM.createPortal(
          <FluentUIProvider
            theme={webLightTheme}
            applicationName="embedded-view"
            targetDocument={iframeDocument}
            applyStylesToPortals={true}
          >
            <EmbeddedApp />
          </FluentUIProvider>,
          iframeDocument.body
        )}
    </>
  );
}`;
export const spfxControlsProviderBasicCode = `import * as ReactDOM from 'react-dom';
import {
  SPFxControlsProvider,
  useSPFxContext,
} from '@spteck/spfx-react-controls';

public render(): void {
  const root = ReactDOM.createRoot(this.domElement);
  root.render(
    <SPFxControlsProvider
      context={this.context}
      applicationName="contoso-people-webpart"
    >
      <Dashboard />
    </SPFxControlsProvider>
  );
}

function Dashboard(): React.ReactElement {
  const context = useSPFxContext();
  const user = context.pageContext.user;

  return (
    <div>
      <h2>Welcome, {user.displayName}</h2>
      <p>Site: {context.pageContext.web.absoluteUrl}</p>
    </div>
  );
}`;

export const localizationProviderBasicCode = `import {
  LocalizationProvider,
  DefaultLocalizationProvider,
  useStrings,
  useComponentStrings,
} from '@spteck/spfx-react-controls';

// Auto-detect locale from browser or SPFx culture info
const locale = DefaultLocalizationProvider.detectLocale();

function App() {
  return (
    <LocalizationProvider locale={locale}>
      <MyComponent />
    </LocalizationProvider>
  );
}

function MyComponent() {
  const strings = useStrings();
  // Access component-specific strings
  const kpiStrings = useComponentStrings('kpi');

  return <p>{strings.common.loading}</p>;
}`;

export const localizationProviderOverridesCode = `import {
  LocalizationProvider,
} from '@spteck/spfx-react-controls';

// Override specific strings — highest priority in the merge chain
const myOverrides = {
  common: {
    loading: 'Please wait…',
    noResults: 'Nothing to show here',
  },
};

function App() {
  return (
    <LocalizationProvider locale="en" overrides={myOverrides}>
      <MyComponent />
    </LocalizationProvider>
  );
}`;

export const localizationProviderCustomProviderCode = `import {
  LocalizationProvider,
  DefaultLocalizationProvider,
} from '@spteck/spfx-react-controls';
import type { ILocalizationProvider } from '@spteck/spfx-react-controls';

// Create a pre-configured provider instance for full control
const provider = new DefaultLocalizationProvider('pt');

// Programmatically change locale later
await provider.setLocale('fr');
void(provider.locale);  // 'fr'
void(provider.isRtl);   // false

// Or pass it into the component tree
function App() {
  return (
    <LocalizationProvider provider={provider}>
      <MyComponent />
    </LocalizationProvider>
  );
}`;
