import { useEffect } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import {
  companyDirectoryStateAtom,
  CompanyDirectoryControl,
  Stack,
} from '@spteck/spfx-react-controls';
import type { IAppGlobalContext } from '@spteck/spfx-react-controls';
import { useSPFxContext } from '@spteck/spfx-react-controls/spfx';
import { webLightTheme } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { companyDirectoryProps } from '../../data/componentProps';

const companyDirectoryCode = `import { useEffect } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import {
  companyDirectoryStateAtom,
  CompanyDirectoryControl,
} from '@spteck/spfx-react-controls';
import type { IAppGlobalContext } from '@spteck/spfx-react-controls';
import { useSPFxContext } from '@spteck/spfx-react-controls/spfx';

export function CompanyDirectorySection() {
  const context = useSPFxContext();
  const setAppGlobalState = useSetAtom(companyDirectoryStateAtom);
  const state = useAtomValue(companyDirectoryStateAtom);

  // Seed the host state so the directory reads the tenant directory
  // through Microsoft Graph.
  useEffect(() => {
    if (!context) return;
    setAppGlobalState((prev) => ({
      ...prev,
      context: context as IAppGlobalContext,
      theme: webLightTheme,
      title: 'Company Directory',
      containerHeight: 600,
    }));
  }, [context, setAppGlobalState]);

  // The internal views read the seeded context, so mount only
  // once the atom already holds the SPFx context.
  if (!state?.context) return null;

  return (
    <CompanyDirectoryControl
      title="Company Directory"
      context={state.context}
      theme={state.theme ?? webLightTheme}
      containerHeight={600}
    />
  );
}`;

interface ICompanyDirectoryShowcaseProps {
  /** True when hosted inside a SharePoint SPFx page (live Graph data). */
  useLiveTeams?: boolean;
}

/**
 * Mounts the migrated m365-widgets CompanyDirectory with live Microsoft
 * Graph data. The original widgets read the SPFx context from
 * `context.custom.spfxContext`; the migrated Graph hooks unwrap that path
 * and fall back to the plain SPFx context, so the directory only renders in
 * the live SPFx host — the plain web app has no Graph client to serve the
 * employee list.
 */
function LiveCompanyDirectory(): JSX.Element {
  const context = useSPFxContext();
  const setAppGlobalState = useSetAtom(companyDirectoryStateAtom);
  const state = useAtomValue(companyDirectoryStateAtom);

  useEffect(() => {
    if (!context) return;
    setAppGlobalState((prev) => ({
      ...prev,
      context: context as unknown as IAppGlobalContext,
      theme: webLightTheme,
      title: 'Company Directory',
      containerHeight: 600,
    }));
  }, [context, setAppGlobalState]);

  // The internal grid/list views call Graph hooks initialized from the
  // seeded context, so the directory must only mount once the atom holds
  // the SPFx context.
  if (!state?.context) return <span />;

  return (
    <ShowcaseSection
      title="Live tenant directory"
      description="Real Microsoft Graph data from your tenant. Browse the paged employee list or use the search box to find people server-side."
      previewStyle={{ minHeight: '700px' }}
    >
      <CompanyDirectoryControl
        title="Company Directory"
        context={state.context}
        theme={state.theme ?? webLightTheme}
        containerHeight={600}
      />
    </ShowcaseSection>
  );
}

export function CompanyDirectoryShowcase({
  useLiveTeams = false,
}: ICompanyDirectoryShowcaseProps): JSX.Element {
  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Company Directory"
        description="Search and browse the tenant directory with grid and list layouts."
      />

      {useLiveTeams ? (
        <LiveCompanyDirectory />
      ) : (
        <ShowcaseSection
          title="Microsoft Graph directory"
          description="The CompanyDirectory control reads the tenant directory through Microsoft Graph with true server-side paging, so the live demo runs from the SPFx showcases in SharePoint. The code sample below shows how an SPFx web part hosts the directory."
          code={companyDirectoryCode}
          properties={companyDirectoryProps}
        >
          <div data-note="Live-only control" />
        </ShowcaseSection>
      )}
    </Stack>
  );
}