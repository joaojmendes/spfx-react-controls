import { OrganizationChart, Stack, type IPerson } from '@spteck/spfx-react-controls';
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

const organizationChartCode = `import { OrganizationChart, type IPerson } from '@spteck/spfx-react-controls';

const people: IPerson[] = ${JSON.stringify(people, null, 2)};

export function TeamOrganizationChart() {
  return <OrganizationChart people={people} startUserId="${startUserId}" />;
}`;

export function OrganizationChartShowcase(): JSX.Element {
  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Organization Chart"
        description="Explore a person’s manager chain, peers, and direct reports."
      />

      <ShowcaseSection
        title="Browse a sample organization"
        description="Search for Lena Ortiz or select a person’s card to see their team. This example uses a local directory."
        code={organizationChartCode}
        properties={organizationChartProps}
      >
        <OrganizationChart people={people} startUserId={startUserId} />
      </ShowcaseSection>
    </Stack>
  );
}
