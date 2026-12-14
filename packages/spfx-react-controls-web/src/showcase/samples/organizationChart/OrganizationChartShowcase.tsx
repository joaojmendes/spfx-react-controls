import { useEffect } from 'react';
import { useAtomValue, useSetAtom } from 'jotai';
import {
  appGlobalStateAtom,
  OrganizationChart,
  Stack,
  type IPerson,
} from '@spteck/spfx-react-controls';
import { useSPFxContext } from '@spteck/spfx-react-controls/spfx';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { organizationChartProps } from '../../data/componentProps';

const startUserId = 'sofia';

const people: IPerson[] = [
  {
    id: 'maya',
    displayName: 'Maya Chen',
    userPrincipalName: 'maya.chen@example.com',
    jobTitle: 'Chief Executive Officer',
  },
  {
    id: 'daniel',
    displayName: 'Daniel Costa',
    userPrincipalName: 'daniel.costa@example.com',
    jobTitle: 'VP of Product and Engineering',
    managerId: 'maya',
  },
  {
    id: 'sofia',
    displayName: 'Sofia Almeida',
    userPrincipalName: 'sofia.almeida@example.com',
    jobTitle: 'Engineering Manager',
    department: 'Engineering',
    managerId: 'daniel',
  },
  {
    id: 'lena',
    displayName: 'Lena Ortiz',
    userPrincipalName: 'lena.ortiz@example.com',
    jobTitle: 'Product Design Lead',
    department: 'Product Design',
    managerId: 'daniel',
  },
  {
    id: 'amara',
    displayName: 'Amara Okafor',
    userPrincipalName: 'amara.okafor@example.com',
    jobTitle: 'Platform Engineer',
    department: 'Engineering',
    managerId: 'sofia',
  },
  {
    id: 'theo',
    displayName: 'Theo Martin',
    userPrincipalName: 'theo.martin@example.com',
    jobTitle: 'Software Engineer',
    department: 'Engineering',
    managerId: 'sofia',
  },
  {
    id: 'noah',
    displayName: 'Noah Silva',
    userPrincipalName: 'noah.silva@example.com',
    jobTitle: 'Quality Engineer',
    department: 'Engineering',
    managerId: 'sofia',
  },
  {
    id: 'rina',
    displayName: 'Rina Patel',
    userPrincipalName: 'rina.patel@example.com',
    jobTitle: 'Product Designer',
    department: 'Product Design',
    managerId: 'lena',
  },
];

const organizationChartCode = `import { useEffect } from 'react';
import { useSetAtom } from 'jotai';
import {
  appGlobalStateAtom,
  OrganizationChart,
} from '@spteck/spfx-react-controls';
import { useSPFxContext } from '@spteck/spfx-react-controls/spfx';

export function TeamOrganizationChart() {
  const context = useSPFxContext();
  const setAppGlobalState = useSetAtom(appGlobalStateAtom);

  // Seed the chart host state before the chart mounts so it reads the
  // signed-in user's tenant directory through Microsoft Graph.
  useEffect(() => {
    if (!context) return;
    setAppGlobalState((prev) => ({
      ...prev,
      context,
      aadUserId: context.pageContext.user.loginName,
      userDisplayName: context.pageContext.user.displayName,
    }));
  }, [context, setAppGlobalState]);

  if (!context) return null;
  return <OrganizationChart />;
}`;

interface IUseOrganizationChartProps {
  /** True when hosted inside a SharePoint SPFx page (live Graph data). */
  useLiveTeams?: boolean;
}

/**
 * Mounts the migrated m365-widgets OrganizationChart with live Microsoft
 * Graph data. Only rendered by the SPFx host (SharePoint), mirroring how the
 * pickers switch between the mock loaders (web app) and the real directory.
 */
function LiveOrganizationChart(): JSX.Element {
  const context = useSPFxContext();
  const setAppGlobalState = useSetAtom(appGlobalStateAtom);
  const chartState = useAtomValue(appGlobalStateAtom);

  useEffect(() => {
    if (!context) return;
    setAppGlobalState((prev) => ({
      ...prev,
      context,
      aadUserId: context.pageContext.user?.loginName ?? '',
      userDisplayName: context.pageContext.user?.displayName ?? '',
    }));
  }, [context, setAppGlobalState]);

  // The migrated chart reads its hooks conditionally on the seeded context
  // (early return inside useOrganizationChartData), so it must only mount
  // once the atom already holds the SPFx context — otherwise React hits a
  // hook-count mismatch on the seeding re-render.
  if (!chartState?.context) return <span />;

  return (
    <ShowcaseSection
      title="Live tenant organization"
      description="Real Microsoft Graph data from your tenant. Search for a person with the employee picker or click any card to explore their team."
      previewStyle={{ minHeight: '700px' }}
    >
      <OrganizationChart />
    </ShowcaseSection>
  );
}

export interface IOrganizationChartShowcaseProps extends IUseOrganizationChartProps {}

export function OrganizationChartShowcase({
  useLiveTeams = false,
}: IOrganizationChartShowcaseProps): JSX.Element {
  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Organization Chart"
        description="Explore a person’s manager chain, peers, and direct reports."
      />

      {useLiveTeams ? (
        <LiveOrganizationChart />
      ) : (
        <ShowcaseSection
          title="Microsoft Graph directory"
          description="The OrganizationChart control reads the signed-in tenant directory through Microsoft Graph, so the live demo runs from the SPFx showcases in SharePoint. The code sample below shows how an SPFx web part hosts the chart."
          code={organizationChartCode}
          properties={organizationChartProps}
        >
          <div hidden>
            {/* Local directory kept as reference data for the code sample. */}
            <span
              data-people-count={people.length}
              data-start-user-id={startUserId}
            />
          </div>
        </ShowcaseSection>
      )}
    </Stack>
  );
}
