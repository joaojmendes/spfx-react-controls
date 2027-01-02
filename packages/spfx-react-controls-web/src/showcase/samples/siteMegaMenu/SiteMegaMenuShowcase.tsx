import React from 'react';
import {
  SiteMegaMenu,
  Stack,
  TypographyControl,
  useSPFxContext,
  type SiteMegaMenuScope,
} from '@spteck/spfx-react-controls';
import { Radio, RadioGroup, tokens } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { siteMegaMenuProps } from '../../data/componentProps';
import {
  siteMegaMenuStandaloneCode,
  siteMegaMenuOverridesCode,
  siteMegaMenuRootCode,
  siteMegaMenuScopeCode,
} from '../../data/siteMegaMenuShowcaseCodeSamples';

const DEMO_LOCAL_CONFIGURATION_ID = 'header';

const SCOPE_DESCRIPTIONS: Record<SiteMegaMenuScope, string> = {
  tenant:
    'Tenant scope — the original behavior: the menu configuration is discovered from the tenant App Catalog library and shared by every site.',
  site: 'Site scope — the configuration is stored in the current site library and shared by every consumer on this site.',
  local:
    `Local scope — the configuration is stored per component instance in the current site library as sharePointMegaMenu-{componentId}-${DEMO_LOCAL_CONFIGURATION_ID}.json (configurationId="header" in this demo).`,
};

export const SiteMegaMenuShowcase: React.FC = () => {
  // Real SPFx context: available when the showcase runs inside the SPFx SPA
  // web part (wrapped by SPFxControlsProvider); undefined in the plain web
  // showcase. The standalone control resolves it the same way on its own.
  const context = useSPFxContext();
  const [scope, setScope] = React.useState<SiteMegaMenuScope>('tenant');

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="SiteMegaMenu"
        description="Site header navigation migrated from the SharePoint Mega Menu application customizer: tenant-driven configuration, audience filtering, permission-aware links, tools popover, Viva Dashboard, and M365 Service Health actions."
      />

      <ShowcaseSection
        title="Live Site Menu"
        description="The actual standalone SiteMegaMenu control. Inside the SPFx SPA showcase it resolves the real SPFx context from SPFxControlsProvider and loads the menu configuration, audience membership and management rights. Outside SharePoint (plain web showcase) it renders the approved informational message instead of loading tenant data."
        properties={siteMegaMenuProps}
        code={`${siteMegaMenuScopeCode}\n\n${siteMegaMenuStandaloneCode}\n\n${siteMegaMenuOverridesCode}\n\n${siteMegaMenuRootCode}`}
      >
        <Stack gap="s">
          <RadioGroup
            value={scope}
            onChange={(_, data) => {
              if (
                data.value === 'tenant' ||
                data.value === 'site' ||
                data.value === 'local'
              ) {
                setScope(data.value);
              }
            }}
            aria-label="SiteMegaMenu configuration scope"
            layout="horizontal"
          >
            <Radio value="tenant" label="Tenant" />
            <Radio value="site" label="Site" />
            <Radio value="local" label="Local" />
          </RadioGroup>

          <SiteMegaMenu
            showUser
            scope={scope}
            configurationId={
              scope === 'local' ? DEMO_LOCAL_CONFIGURATION_ID : undefined
            }
          />

          <TypographyControl
            fontSize="xs"
            color={tokens.colorNeutralForeground3}
          >
            {context ? SCOPE_DESCRIPTIONS[scope] : SCOPE_DESCRIPTIONS.tenant}
          </TypographyControl>
          {!context && (
            <TypographyControl
              fontSize="xs"
              color={tokens.colorNeutralForeground3}
            >
              No SPFx context available — the control shows the informational
              message (only available on the spfx-showcase-spa), so the scope
              selector has no storage effect here.
            </TypographyControl>
          )}
        </Stack>
      </ShowcaseSection>
    </Stack>
  );
};