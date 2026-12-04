/**
 * pickerMockData.ts
 *
 * Deterministic mock data sources for the SitePicker, ListPicker and
 * FieldPicker showcases.
 *
 * The web application runs outside SharePoint, so there is no SPFx context and
 * no Microsoft Graph client. Rather than faking the picker UI, the showcases
 * drive the *real* controls through their documented loader overrides
 * (`searchSites`, `loadLists`, `loadFields`). That exercises the genuine
 * default-discovery, debounced search, server-side pagination, de-duplication
 * and error-handling paths.
 *
 * Every loader honours the same contract as the production implementation:
 *   - `from` / `skip` is a 0-based offset over the *unfiltered* result set
 *   - `size` / `top` is the requested page size
 *   - `hasMore` reports whether another page exists
 *   - `consumedHits` reports how many raw rows the page covered
 */

import type {
  IContentTypePickerProps,
  IFieldPickerPage,
  IFieldPickerPageItem,
  IFolderPickerPage,
  IFolderPickerPageItem,
  IListPickerPage,
  IListPickerPageItem,
  IPeopleSearchPage,
  IPeopleSearchPageItem,
  ISiteSearchPage,
  ISiteSearchPageItem,
  ITeamChannelPickerPage,
  ITeamChannelPickerPageItem,
  ITeamPickerPage,
  ITeamPickerPageItem,
  ITaxonomyPickerPage,
  ITaxonomyPickerPageItem,
  ITreeControlChildrenPage,
  ITreeControlNode,
} from '@spteck/spfx-react-controls';

/** Simulated network latency so loading states are observable. */
const MOCK_LATENCY_MS = 450;

/** Resolves after the simulated latency. */
const delay = (ms = MOCK_LATENCY_MS): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

/* ────────────────────────────── Sites ────────────────────────────── */

const SITE_NAMES: readonly string[] = [
  'Marketing',
  'Engineering',
  'Human Resources',
  'Finance',
  'Sales',
  'Customer Success',
  'Product Management',
  'Design System',
  'Legal',
  'Procurement',
  'Operations',
  'Information Technology',
  'Data Platform',
  'Security',
  'Facilities',
  'Communications',
  'Research and Development',
  'Quality Assurance',
  'Support',
  'Training',
  'Partner Portal',
  'Executive',
  'Strategy',
  'Innovation Lab',
  'Compliance',
  'Risk Management',
  'Supply Chain',
  'Manufacturing',
  'Logistics',
  'Retail',
  'Digital Workplace',
  'Intranet',
  'Knowledge Base',
  'Project Management Office',
  'Architecture',
  'Cloud Platform',
  'Mobile Engineering',
  'Frontend Guild',
  'Backend Guild',
  'DevOps',
  'Site Reliability',
  'Business Intelligence',
  'Analytics',
  'Machine Learning',
  'Artificial Intelligence',
  'Automation',
  'Integration Services',
  'Identity and Access',
  'Network Operations',
  'Service Desk',
  'Change Management',
  'Release Management',
  'Documentation',
  'Community',
  'Events',
  'Newsroom',
  'Brand',
  'Content Studio',
  'Localization',
  'Accessibility',
];

const SITE_DESCRIPTIONS: readonly string[] = [
  'Team collaboration hub',
  'Departmental intranet',
  'Project workspace',
  'Document library and records',
  'Knowledge sharing portal',
  'Cross-functional program site',
];

/** Builds the full mock site catalogue. */
const ALL_SITES: readonly ISiteSearchPageItem[] = SITE_NAMES.map((name, index) => {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return {
    id: `contoso.sharepoint.com,${(index + 1).toString(16).padStart(8, '0')}-0000-4000-8000-000000000000,${(index + 1).toString(16).padStart(8, '0')}-1111-4111-8111-111111111111`,
    displayName: name,
    webUrl: `https://contoso.sharepoint.com/sites/${slug}`,
    description: SITE_DESCRIPTIONS[index % SITE_DESCRIPTIONS.length],
  };
});

/**
 * Mock implementation of the Microsoft Graph Search call used by `SitePicker`.
 *
 * An empty query returns the full catalogue, mirroring the picker's default
 * discovery mode. A non-empty query filters on display name and URL.
 */
export const mockSearchSites = async (
  query: string,
  from: number,
  size: number,
): Promise<ISiteSearchPage> => {
  await delay();

  const term = query.trim().toLowerCase();
  const matches = term.length === 0
    ? ALL_SITES
    : ALL_SITES.filter(
        (site) =>
          site.displayName.toLowerCase().includes(term) ||
          site.webUrl.toLowerCase().includes(term),
      );

  const start = Math.max(0, from);
  const page = matches.slice(start, start + size);

  return {
    sites: page,
    hasMore: start + page.length < matches.length,
    consumedHits: page.length,
    total: matches.length,
  };
};

/* ───────────────────────────── Teams ─────────────────────────────── */

const TEAM_NAMES: readonly string[] = [
  'Engineering Core',
  'Product Design',
  'Frontend Guild',
  'Backend Services',
  'DevOps & Cloud',
  'Security Champions',
  'Data & Analytics',
  'Project Orion',
  'Project Nova',
  'Customer Success',
  'Sales Enablement',
  'Marketing Team',
  'Human Resources',
  'Finance Operations',
  'Legal & Compliance',
  'Facilities',
  'Research and Development',
  'Partner Success',
  'Executive Leadership',
  'Digital Workplace',
  'Knowledge Management',
  'Architecture Board',
  'AI Innovation',
  'Mobile Engineering',
  'Quality Engineering',
  'Incident Response',
  'Sustainability',
  'Accessibility Guild',
  'Community Champions',
  'New Hire Onboarding',
  'Archive 2025',
  'Legacy Operations',
];

const TEAM_DESCRIPTIONS: readonly string[] = [
  'Team collaboration and delivery',
  'Cross-functional project workspace',
  'Shared knowledge and community',
  'Department operations and planning',
];

const ALL_TEAMS: readonly ITeamPickerPageItem[] = TEAM_NAMES.map(
  (displayName, index) => ({
    id: `${(index + 1).toString(16).padStart(8, '0')}-b2bb-4bbb-8bbb-${index
      .toString(16)
      .padStart(12, '0')}`,
    displayName,
    description: TEAM_DESCRIPTIONS[index % TEAM_DESCRIPTIONS.length],
    visibility: index % 4 === 0 ? 'Public' : 'Private',
    isArchived: index >= TEAM_NAMES.length - 2,
  }),
);

export const mockLoadTeams = async (
  searchText: string,
  skip: number,
  top: number,
): Promise<ITeamPickerPage> => {
  await delay();

  const query = searchText.trim().toLowerCase();
  const matches =
    query.length === 0
      ? ALL_TEAMS
      : ALL_TEAMS.filter(
          (team) =>
            team.displayName.toLowerCase().includes(query) ||
            team.description?.toLowerCase().includes(query) === true,
        );
  const start = Math.max(0, skip);
  const page = matches.slice(start, start + top);

  return {
    teams: page,
    hasMore: start + page.length < matches.length,
    consumedHits: page.length,
    total: matches.length,
  };
};

/* ────────────────────────────── People ───────────────────────────── */

interface IPeopleSeed {
  displayName: string;
  mail: string;
  jobTitle?: string;
  department?: string;
}

/** Deterministic people catalogue used by the PeoplePicker showcase. */
const PEOPLE_SEEDS: readonly IPeopleSeed[] = [
  { displayName: 'Adele Vance', mail: 'adelev@contoso.com', jobTitle: 'Retail Manager', department: 'Retail' },
  { displayName: 'Alex Wilber', mail: 'alexw@contoso.com', jobTitle: 'Marketing Assistant', department: 'Marketing' },
  { displayName: 'Megan Bowen', mail: 'meganb@contoso.com', jobTitle: 'Marketing Manager', department: 'Marketing' },
  { displayName: 'Pradeep Gupta', mail: 'pradeepg@contoso.com', jobTitle: 'Principal Engineer', department: 'Engineering' },
  { displayName: 'Joni Sherman', mail: 'jonis@contoso.com', jobTitle: 'Compliance Officer', department: 'Legal' },
  { displayName: 'Lynne Robbins', mail: 'lynner@contoso.com', jobTitle: 'Product Lead', department: 'Product' },
  { displayName: 'Diego Siciliani', mail: 'diegos@contoso.com', jobTitle: 'Support Specialist', department: 'Support' },
  { displayName: 'Isaiah Langer', mail: 'isaiahl@contoso.com', jobTitle: 'Account Manager', department: 'Sales' },
  { displayName: 'Grady Archie', mail: 'gradya@contoso.com', jobTitle: 'Designer', department: 'Design' },
  { displayName: 'Henrietta Mueller', mail: 'henriettam@contoso.com', jobTitle: 'Finance Analyst', department: 'Finance' },
  { displayName: 'Johanna Lorenz', mail: 'johannal@contoso.com', jobTitle: 'HR Partner', department: 'Human Resources' },
  { displayName: 'Lee Gu', mail: 'leeg@contoso.com', jobTitle: 'Cloud Architect', department: 'Engineering' },
  { displayName: 'Lidia Holloway', mail: 'lidiah@contoso.com', jobTitle: 'Program Manager', department: 'Operations' },
  { displayName: 'Lynne Chen', mail: 'lynnec@contoso.com', jobTitle: 'Data Analyst', department: 'Analytics' },
  { displayName: 'Mario Rogers', mail: 'marior@contoso.com', jobTitle: 'Security Specialist', department: 'Security' },
  { displayName: 'Miriam Graham', mail: 'miriamg@contoso.com', jobTitle: 'Communications Lead', department: 'Communications' },
  { displayName: 'Nestor Wilke', mail: 'nestorw@contoso.com', jobTitle: 'IT Manager', department: 'Information Technology' },
  { displayName: 'Raul Razo', mail: 'raulr@contoso.com', jobTitle: 'Facilities Coordinator', department: 'Facilities' },
  { displayName: 'Robin Counts', mail: 'robinc@contoso.com', jobTitle: 'Research Lead', department: 'Research' },
  { displayName: 'Sonia Carney', mail: 'soniac@contoso.com', jobTitle: 'Talent Partner', department: 'Human Resources' },
  { displayName: 'Tomasz Winiarski', mail: 'tomaszw@contoso.com', jobTitle: 'DevOps Engineer', department: 'Engineering' },
  { displayName: 'Vanessa Ferreira', mail: 'vanessaf@contoso.com', jobTitle: 'Brand Manager', department: 'Marketing' },
  { displayName: 'Wendy Chen', mail: 'wendyc@contoso.com', jobTitle: 'Quality Engineer', department: 'Quality Assurance' },
  { displayName: 'Yvonne McKinney', mail: 'yvonnem@contoso.com', jobTitle: 'Legal Counsel', department: 'Legal' },
  { displayName: 'Zachary Foster', mail: 'zacharyf@contoso.com', jobTitle: 'Sales Engineer', department: 'Sales' },
  { displayName: 'Allan Davis', mail: 'alland@contoso.com', jobTitle: 'Solutions Architect', department: 'Engineering' },
  { displayName: 'Bonnie Russell', mail: 'bonnier@contoso.com', jobTitle: 'Project Coordinator', department: 'Operations' },
  { displayName: 'Carlos Garcia', mail: 'carlosg@contoso.com', jobTitle: 'Platform Engineer', department: 'Engineering' },
  { displayName: 'Dana Mohamed', mail: 'danam@contoso.com', jobTitle: 'Content Strategist', department: 'Marketing' },
  { displayName: 'Elliot Reed', mail: 'elliotr@contoso.com', jobTitle: 'Business Analyst', department: 'Finance' },
];

/** Builds the full mock people catalogue with stable Graph-shaped ids. */
const ALL_PEOPLE: readonly IPeopleSearchPageItem[] = PEOPLE_SEEDS.map(
  (seed, index) => ({
    id: `${(index + 1).toString(16).padStart(8, '0')}-cccc-4ccc-8ccc-${index
      .toString(16)
      .padStart(12, '0')}`,
    displayName: seed.displayName,
    mail: seed.mail,
    userPrincipalName: seed.mail,
    jobTitle: seed.jobTitle,
    department: seed.department,
    imageUrl: `https://i.pravatar.cc/64?u=${encodeURIComponent(seed.mail)}`,
  }),
);

/**
 * Mock implementation of the Microsoft Graph Search call used by `PeoplePicker`.
 *
 * An empty query returns the full catalogue, mirroring the picker's default
 * discovery mode. A non-empty query filters on name, e-mail, job title and
 * department.
 */
export const mockSearchPeople = async (
  query: string,
  from: number,
  size: number,
): Promise<IPeopleSearchPage> => {
  await delay();

  const term = query.trim().toLowerCase();
  const matches =
    term.length === 0
      ? ALL_PEOPLE
      : ALL_PEOPLE.filter(
          (person) =>
            person.displayName.toLowerCase().includes(term) ||
            person.mail?.toLowerCase().includes(term) === true ||
            person.jobTitle?.toLowerCase().includes(term) === true ||
            person.department?.toLowerCase().includes(term) === true,
        );

  const start = Math.max(0, from);
  const page = matches.slice(start, start + size);

  return {
    people: page,
    hasMore: start + page.length < matches.length,
    consumedHits: page.length,
    total: matches.length,
  };
};

/* ─────────────────────────── Team channels ───────────────────────── */

const CHANNEL_NAMES: ReadonlyArray<{
  displayName: string;
  description: string;
  membershipType: "standard" | "private" | "shared";
  isArchived?: boolean;
}> = [
  {
    displayName: 'General',
    description: 'Team-wide announcements and conversation',
    membershipType: 'standard',
  },
  {
    displayName: 'Announcements',
    description: 'Important updates and milestones',
    membershipType: 'standard',
  },
  {
    displayName: 'Planning',
    description: 'Roadmap, delivery plans and priorities',
    membershipType: 'private',
  },
  {
    displayName: 'Project Updates',
    description: 'Channel shared with partner teams',
    membershipType: 'shared',
  },
  {
    displayName: 'Budget and Finance',
    description: 'Restricted finance discussions',
    membershipType: 'private',
  },
  {
    displayName: 'Previous Quarter',
    description: 'Archived project discussions',
    membershipType: 'standard',
    isArchived: true,
  },
];

const getMockChannels = (
  teamId: string,
): readonly ITeamChannelPickerPageItem[] =>
  CHANNEL_NAMES.map((channel, index) => ({
    id: `${teamId}-channel-${index + 1}`,
    teamId,
    displayName: channel.displayName,
    description: channel.description,
    membershipType: channel.membershipType,
    isArchived: channel.isArchived,
    webUrl: `https://teams.microsoft.com/l/channel/${teamId}/${index + 1}`,
  }));

export const mockLoadChannels = async (
  teamId: string,
  searchText: string,
  skip: number,
  top: number,
): Promise<ITeamChannelPickerPage> => {
  await delay();

  const query = searchText.trim().toLowerCase();
  const channels = teamId ? getMockChannels(teamId) : [];
  const matches =
    query.length === 0
      ? channels
      : channels.filter(
          (channel) =>
            channel.displayName.toLowerCase().includes(query) ||
            channel.description?.toLowerCase().includes(query) === true ||
            channel.membershipType?.toLowerCase().includes(query) === true,
        );
  const start = Math.max(0, skip);
  const page = matches.slice(start, start + top);

  return {
    channels: page,
    hasMore: start + page.length < matches.length,
    consumedHits: page.length,
    total: matches.length,
  };
};

/* ────────────────────────────── Lists ────────────────────────────── */

interface IListSeed {
  title: string;
  baseTemplate: number;
  itemCount: number;
}

const LIST_SEEDS: readonly IListSeed[] = [
  { title: 'Documents', baseTemplate: 101, itemCount: 1284 },
  { title: 'Site Assets', baseTemplate: 101, itemCount: 96 },
  { title: 'Site Pages', baseTemplate: 119, itemCount: 42 },
  { title: 'Style Library', baseTemplate: 101, itemCount: 18 },
  { title: 'Shared Documents', baseTemplate: 101, itemCount: 640 },
  { title: 'Announcements', baseTemplate: 100, itemCount: 37 },
  { title: 'Tasks', baseTemplate: 107, itemCount: 214 },
  { title: 'Calendar', baseTemplate: 106, itemCount: 88 },
  { title: 'Contacts', baseTemplate: 105, itemCount: 156 },
  { title: 'Links', baseTemplate: 103, itemCount: 24 },
  { title: 'Issues', baseTemplate: 110, itemCount: 61 },
  { title: 'Project Register', baseTemplate: 100, itemCount: 73 },
  { title: 'Risk Log', baseTemplate: 100, itemCount: 45 },
  { title: 'Meeting Notes', baseTemplate: 100, itemCount: 302 },
  { title: 'Policies', baseTemplate: 101, itemCount: 57 },
  { title: 'Procedures', baseTemplate: 101, itemCount: 91 },
  { title: 'Templates', baseTemplate: 101, itemCount: 34 },
  { title: 'Training Materials', baseTemplate: 101, itemCount: 210 },
  { title: 'Photo Gallery', baseTemplate: 109, itemCount: 412 },
  { title: 'Asset Register', baseTemplate: 100, itemCount: 168 },
  { title: 'Vendor List', baseTemplate: 100, itemCount: 52 },
  { title: 'Contracts', baseTemplate: 101, itemCount: 143 },
  { title: 'Invoices', baseTemplate: 101, itemCount: 987 },
  { title: 'Purchase Orders', baseTemplate: 100, itemCount: 265 },
  { title: 'Employee Directory', baseTemplate: 100, itemCount: 480 },
  { title: 'Onboarding Checklist', baseTemplate: 107, itemCount: 29 },
  { title: 'FAQ', baseTemplate: 100, itemCount: 64 },
  { title: 'Release Notes', baseTemplate: 100, itemCount: 118 },
  { title: 'Change Requests', baseTemplate: 100, itemCount: 205 },
  { title: 'Incident Log', baseTemplate: 100, itemCount: 731 },
  { title: 'Service Catalogue', baseTemplate: 100, itemCount: 39 },
  { title: 'Knowledge Articles', baseTemplate: 101, itemCount: 356 },
  { title: 'Brand Guidelines', baseTemplate: 101, itemCount: 22 },
  { title: 'Campaign Assets', baseTemplate: 101, itemCount: 174 },
  { title: 'Event Planning', baseTemplate: 100, itemCount: 48 },
  { title: 'Feedback', baseTemplate: 100, itemCount: 512 },
  { title: 'Ideas', baseTemplate: 100, itemCount: 87 },
  { title: 'Audit Findings', baseTemplate: 100, itemCount: 66 },
  { title: 'Compliance Register', baseTemplate: 100, itemCount: 41 },
  { title: 'Archive', baseTemplate: 101, itemCount: 2048 },
];

/** Builds the full mock list catalogue with stable GUIDs. */
const ALL_LISTS: readonly IListPickerPageItem[] = LIST_SEEDS.map((seed, index) => ({
  id: `${(index + 1).toString(16).padStart(8, '0')}-aaaa-4aaa-8aaa-${index.toString(16).padStart(12, '0')}`,
  title: seed.title,
  baseTemplate: seed.baseTemplate,
  itemCount: seed.itemCount,
  lastItemModifiedDate: new Date(Date.UTC(2026, 10, 1 + (index % 26))).toISOString(),
}));

/**
 * Mock implementation of the SharePoint lists request used by `ListPicker`.
 *
 * An empty search returns the full catalogue (default discovery). A non-empty
 * search filters on list title.
 */
export const mockLoadLists = async (
  searchText: string,
  skip: number,
  top: number,
): Promise<IListPickerPage> => {
  await delay();

  const term = searchText.trim().toLowerCase();
  const matches = term.length === 0
    ? ALL_LISTS
    : ALL_LISTS.filter((list) => list.title.toLowerCase().includes(term));

  const start = Math.max(0, skip);
  const page = matches.slice(start, start + top);

  return {
    lists: page,
    hasMore: start + page.length < matches.length,
    consumedHits: page.length,
    total: matches.length,
  };
};

/* ────────────────────────────── Fields ────────────────────────────── */

interface IFieldSeed {
  internalName: string;
  title: string;
  typeAsString: string;
  group: string;
  required?: boolean;
  hidden?: boolean;
  readOnly?: boolean;
}

const FIELD_SEEDS: readonly IFieldSeed[] = [
  { internalName: 'ID', title: 'ID', typeAsString: 'Counter', group: 'Base Columns', readOnly: true },
  { internalName: 'Title', title: 'Title', typeAsString: 'Text', group: 'Base Columns', required: true },
  { internalName: 'Created', title: 'Created', typeAsString: 'DateTime', group: 'Base Columns', readOnly: true },
  { internalName: 'Modified', title: 'Modified', typeAsString: 'DateTime', group: 'Base Columns', readOnly: true },
  { internalName: 'Author', title: 'Created By', typeAsString: 'User', group: 'Base Columns', readOnly: true },
  { internalName: 'Editor', title: 'Modified By', typeAsString: 'User', group: 'Base Columns', readOnly: true },
  { internalName: '_UIVersionString', title: 'Version', typeAsString: 'Text', group: 'Base Columns', readOnly: true },
  { internalName: 'Attachments', title: 'Attachments', typeAsString: 'Attachments', group: 'Base Columns', hidden: true },
  { internalName: 'ContentType', title: 'Content Type', typeAsString: 'Computed', group: 'Base Columns', readOnly: true },
  { internalName: 'Department', title: 'Department', typeAsString: 'Choice', group: 'Custom Columns', required: true },
  { internalName: 'Status', title: 'Status', typeAsString: 'Choice', group: 'Custom Columns' },
  { internalName: 'Priority', title: 'Priority', typeAsString: 'Choice', group: 'Custom Columns' },
  { internalName: 'DueDate', title: 'Due Date', typeAsString: 'DateTime', group: 'Custom Columns' },
  { internalName: 'StartDate', title: 'Start Date', typeAsString: 'DateTime', group: 'Custom Columns' },
  { internalName: 'EstimatedHours', title: 'Estimated Hours', typeAsString: 'Number', group: 'Custom Columns' },
  { internalName: 'ActualHours', title: 'Actual Hours', typeAsString: 'Number', group: 'Custom Columns' },
  { internalName: 'Budget', title: 'Budget', typeAsString: 'Currency', group: 'Custom Columns' },
  { internalName: 'Cost', title: 'Cost', typeAsString: 'Currency', group: 'Custom Columns' },
  { internalName: 'IsApproved', title: 'Is Approved', typeAsString: 'Boolean', group: 'Custom Columns' },
  { internalName: 'IsArchived', title: 'Is Archived', typeAsString: 'Boolean', group: 'Custom Columns' },
  { internalName: 'Owner', title: 'Owner', typeAsString: 'User', group: 'Custom Columns' },
  { internalName: 'Reviewers', title: 'Reviewers', typeAsString: 'UserMulti', group: 'Custom Columns' },
  { internalName: 'Tags', title: 'Tags', typeAsString: 'TaxonomyFieldTypeMulti', group: 'Custom Columns' },
  { internalName: 'Category', title: 'Category', typeAsString: 'TaxonomyFieldType', group: 'Custom Columns' },
  { internalName: 'RelatedItems', title: 'Related Items', typeAsString: 'LookupMulti', group: 'Custom Columns' },
  { internalName: 'ParentProject', title: 'Parent Project', typeAsString: 'Lookup', group: 'Custom Columns' },
  { internalName: 'Summary', title: 'Summary', typeAsString: 'Note', group: 'Custom Columns' },
  { internalName: 'Description', title: 'Description', typeAsString: 'Note', group: 'Custom Columns' },
  { internalName: 'Website', title: 'Website', typeAsString: 'URL', group: 'Custom Columns' },
  { internalName: 'DocumentLink', title: 'Document Link', typeAsString: 'URL', group: 'Custom Columns' },
  { internalName: 'Thumbnail', title: 'Thumbnail', typeAsString: 'Image', group: 'Custom Columns' },
  { internalName: 'TotalCost', title: 'Total Cost', typeAsString: 'Calculated', group: 'Custom Columns', readOnly: true },
  { internalName: 'DaysOpen', title: 'Days Open', typeAsString: 'Calculated', group: 'Custom Columns', readOnly: true },
  { internalName: 'Region', title: 'Region', typeAsString: 'Choice', group: 'Regional Columns' },
  { internalName: 'Country', title: 'Country', typeAsString: 'Choice', group: 'Regional Columns' },
  { internalName: 'CurrencyCode', title: 'Currency Code', typeAsString: 'Text', group: 'Regional Columns' },
  { internalName: 'TimeZone', title: 'Time Zone', typeAsString: 'Choice', group: 'Regional Columns' },
  { internalName: 'Language', title: 'Language', typeAsString: 'Choice', group: 'Regional Columns' },
  { internalName: 'ComplianceFlag', title: 'Compliance Flag', typeAsString: 'Boolean', group: 'Compliance Columns' },
  { internalName: 'RetentionYears', title: 'Retention Years', typeAsString: 'Number', group: 'Compliance Columns' },
  { internalName: 'Classification', title: 'Classification', typeAsString: 'Choice', group: 'Compliance Columns', required: true },
  { internalName: 'AuditTrail', title: 'Audit Trail', typeAsString: 'Note', group: 'Compliance Columns', readOnly: true },
  { internalName: 'LegacyCode', title: 'Legacy Code', typeAsString: 'Text', group: 'Legacy Columns', hidden: true },
  { internalName: 'MigratedOn', title: 'Migrated On', typeAsString: 'DateTime', group: 'Legacy Columns', hidden: true },
  { internalName: 'OldOwner', title: 'Old Owner', typeAsString: 'Text', group: 'Legacy Columns', hidden: true },
];

/** Builds the full mock field catalogue with stable GUIDs. */
const ALL_FIELDS: readonly IFieldPickerPageItem[] = FIELD_SEEDS.map((seed, index) => ({
  id: `${(index + 1).toString(16).padStart(8, '0')}-bbbb-4bbb-8bbb-${index.toString(16).padStart(12, '0')}`,
  internalName: seed.internalName,
  title: seed.title,
  typeAsString: seed.typeAsString,
  hidden: seed.hidden ?? false,
  readOnly: seed.readOnly ?? false,
  group: seed.group,
  required: seed.required ?? false,
}));

/**
 * Mock implementation of the SharePoint fields request used by `FieldPicker`.
 *
 * An empty search returns the full catalogue (default discovery). A non-empty
 * search filters on display name and internal name.
 */
export const mockLoadFields = async (
  searchText: string,
  skip: number,
  top: number,
): Promise<IFieldPickerPage> => {
  await delay();

  const term = searchText.trim().toLowerCase();
  const matches = term.length === 0
    ? ALL_FIELDS
    : ALL_FIELDS.filter(
        (field) =>
          field.title.toLowerCase().includes(term) ||
          field.internalName.toLowerCase().includes(term),
      );

  const start = Math.max(0, skip);
  const page = matches.slice(start, start + top);

  return {
    fields: page,
    hasMore: start + page.length < matches.length,
    consumedHits: page.length,
    total: matches.length,
  };
};

export const MOCK_CONTENT_TYPE_LIBRARY_ID = 'eeb0a4ba-c725-4a43-92a8-2fe244976a84';

const libraryContentTypes = [
  { StringId: '0x0101', Name: 'Document', Group: 'Document Content Types' },
  { StringId: '0x0101D520', Name: 'Document Set', Group: 'Document Set Content Types' },
  { StringId: '0x010101', Name: 'Contract', Group: 'Business Content Types', Description: 'Supplier and customer agreements' },
  { StringId: '0x010102', Name: 'Project Plan', Group: 'Business Content Types' },
];

const siteContentTypes = [
  ...libraryContentTypes,
  { StringId: '0x01', Name: 'Item', Group: 'List Content Types' },
  { StringId: '0x0102', Name: 'Event', Group: 'List Content Types' },
  { StringId: '0x0106', Name: 'Contact', Group: 'List Content Types' },
  { StringId: '0x0120', Name: 'Folder', Group: 'Folder Content Types' },
];

export const mockLoadContentTypes: NonNullable<IContentTypePickerProps['loadContentTypes']> =
  async ({ listId, group, orderBy }) => {
    await delay();
    const catalog = listId ? libraryContentTypes : siteContentTypes;
    const matches = group ? catalog.filter((contentType) => contentType.Group === group) : catalog;
    const ordered = orderBy ? [...matches].sort((a, b) => a[orderBy].localeCompare(b[orderBy])) : matches;
    return ordered.map((contentType) => ({ ...contentType, Id: { StringValue: contentType.StringId } }));
  };

/* ────────────────────────────── Folders ───────────────────────────── */

/** Server-relative URL of the mock library root. */
export const MOCK_FOLDER_ROOT = '/sites/intranet/Shared Documents';

interface IFolderSeed {
  /** Folder name. */
  name: string;
  /** Child folder names, when the folder has sub-folders. */
  children?: readonly string[];
  /** Number of direct children reported by the service. */
  itemCount: number;
}

/**
 * Deterministic folder tree, keyed by the server-relative URL of the parent.
 *
 * The root holds enough folders to span several pages at the default page size
 * of 25, so infinite scrolling is observable without typing.
 */
const FOLDER_TREE: Map<string, readonly IFolderSeed[]> = new Map<
  string,
  readonly IFolderSeed[]
>([
  [
    MOCK_FOLDER_ROOT,
    [
      { name: 'Annual Reports', itemCount: 42, children: ['2024', '2025', '2026'] },
      { name: 'Architecture', itemCount: 18, children: ['ADRs', 'Diagrams'] },
      { name: 'Brand Assets', itemCount: 96, children: ['Logos', 'Typography'] },
      { name: 'Budgets', itemCount: 31, children: ['FY24', 'FY25'] },
      { name: 'Contracts', itemCount: 74, children: ['Active', 'Expired'] },
      { name: 'Design System', itemCount: 55, children: ['Components', 'Tokens'] },
      { name: 'Engineering', itemCount: 63, children: ['Backend', 'Frontend', 'Mobile'] },
      { name: 'Finance', itemCount: 27, children: ['Invoices', 'Payroll'] },
      { name: 'Governance', itemCount: 12 },
      { name: 'Human Resources', itemCount: 39, children: ['Onboarding', 'Policies'] },
      { name: 'Invoices', itemCount: 210 },
      { name: 'Knowledge Base', itemCount: 88, children: ['How To', 'Runbooks'] },
      { name: 'Legal', itemCount: 24, children: ['NDAs', 'Templates'] },
      { name: 'Marketing', itemCount: 67, children: ['Campaigns', 'Collateral'] },
      { name: 'Meeting Notes', itemCount: 143 },
      { name: 'Operations', itemCount: 51, children: ['Incidents', 'Schedules'] },
      { name: 'Presentations', itemCount: 118 },
      { name: 'Procurement', itemCount: 33, children: ['Suppliers'] },
      { name: 'Product', itemCount: 46, children: ['Roadmaps', 'Specs'] },
      { name: 'Projects', itemCount: 92, children: ['Apollo', 'Gemini', 'Orion'] },
      { name: 'Quality Assurance', itemCount: 29, children: ['Test Plans'] },
      { name: 'Research', itemCount: 21 },
      { name: 'Sales', itemCount: 58, children: ['Proposals', 'Quotes'] },
      { name: 'Security', itemCount: 17, children: ['Audits'] },
      { name: 'Strategy', itemCount: 14 },
      { name: 'Support', itemCount: 71, children: ['Escalations', 'Tickets'] },
      { name: 'Templates', itemCount: 36 },
      { name: 'Training', itemCount: 44, children: ['Courses', 'Videos'] },
      { name: 'Vendors', itemCount: 26 },
      { name: 'Workshops', itemCount: 19 },
    ],
  ],
  [
    `${MOCK_FOLDER_ROOT}/Annual Reports`,
    [
      { name: '2024', itemCount: 12 },
      { name: '2025', itemCount: 15 },
      { name: '2026', itemCount: 9 },
    ],
  ],
  [
    `${MOCK_FOLDER_ROOT}/Architecture`,
    [
      { name: 'ADRs', itemCount: 22 },
      { name: 'Diagrams', itemCount: 31 },
    ],
  ],
  [
    `${MOCK_FOLDER_ROOT}/Brand Assets`,
    [
      { name: 'Logos', itemCount: 48 },
      { name: 'Typography', itemCount: 11 },
    ],
  ],
  [
    `${MOCK_FOLDER_ROOT}/Budgets`,
    [
      { name: 'FY24', itemCount: 14 },
      { name: 'FY25', itemCount: 17 },
    ],
  ],
  [
    `${MOCK_FOLDER_ROOT}/Contracts`,
    [
      { name: 'Active', itemCount: 52 },
      { name: 'Expired', itemCount: 22 },
    ],
  ],
  [
    `${MOCK_FOLDER_ROOT}/Design System`,
    [
      { name: 'Components', itemCount: 64 },
      { name: 'Tokens', itemCount: 18 },
    ],
  ],
  [
    `${MOCK_FOLDER_ROOT}/Engineering`,
    [
      { name: 'Backend', itemCount: 27 },
      { name: 'Frontend', itemCount: 34 },
      { name: 'Mobile', itemCount: 21 },
    ],
  ],
  [
    `${MOCK_FOLDER_ROOT}/Finance`,
    [
      { name: 'Invoices', itemCount: 96 },
      { name: 'Payroll', itemCount: 12 },
    ],
  ],
  [
    `${MOCK_FOLDER_ROOT}/Human Resources`,
    [
      { name: 'Onboarding', itemCount: 23 },
      { name: 'Policies', itemCount: 16 },
    ],
  ],
  [
    `${MOCK_FOLDER_ROOT}/Knowledge Base`,
    [
      { name: 'How To', itemCount: 57 },
      { name: 'Runbooks', itemCount: 31 },
    ],
  ],
  [
    `${MOCK_FOLDER_ROOT}/Legal`,
    [
      { name: 'NDAs', itemCount: 19 },
      { name: 'Templates', itemCount: 8 },
    ],
  ],
  [
    `${MOCK_FOLDER_ROOT}/Marketing`,
    [
      { name: 'Campaigns', itemCount: 41 },
      { name: 'Collateral', itemCount: 26 },
    ],
  ],
  [
    `${MOCK_FOLDER_ROOT}/Operations`,
    [
      { name: 'Incidents', itemCount: 38 },
      { name: 'Schedules', itemCount: 13 },
    ],
  ],
  [
    `${MOCK_FOLDER_ROOT}/Procurement`,
    [{ name: 'Suppliers', itemCount: 24 }],
  ],
  [
    `${MOCK_FOLDER_ROOT}/Product`,
    [
      { name: 'Roadmaps', itemCount: 9 },
      { name: 'Specs', itemCount: 37 },
    ],
  ],
  [
    `${MOCK_FOLDER_ROOT}/Projects`,
    [
      { name: 'Apollo', itemCount: 44 },
      { name: 'Gemini', itemCount: 28 },
      { name: 'Orion', itemCount: 20 },
    ],
  ],
  [
    `${MOCK_FOLDER_ROOT}/Quality Assurance`,
    [{ name: 'Test Plans', itemCount: 29 }],
  ],
  [
    `${MOCK_FOLDER_ROOT}/Sales`,
    [
      { name: 'Proposals', itemCount: 33 },
      { name: 'Quotes', itemCount: 25 },
    ],
  ],
  [
    `${MOCK_FOLDER_ROOT}/Security`,
    [{ name: 'Audits', itemCount: 17 }],
  ],
  [
    `${MOCK_FOLDER_ROOT}/Support`,
    [
      { name: 'Escalations', itemCount: 15 },
      { name: 'Tickets', itemCount: 56 },
    ],
  ],
  [
    `${MOCK_FOLDER_ROOT}/Training`,
    [
      { name: 'Courses', itemCount: 21 },
      { name: 'Videos', itemCount: 23 },
    ],
  ],
]);

/** Flattens the tree into `{ parentUrl, seed }` pairs for recursive search. */
const ALL_FOLDER_ENTRIES: readonly { parentUrl: string; seed: IFolderSeed }[] = Array.from(
  FOLDER_TREE.entries(),
).flatMap(([parentUrl, seeds]) => seeds.map((seed) => ({ parentUrl, seed })));

/** Builds the server-relative URL of a folder from its parent URL and name. */
const joinFolderUrl = (parentUrl: string, name: string): string =>
  `${parentUrl.replace(/\/+$/, '')}/${name}`;

/** Maps a folder seed to the picker's page item shape. */
const toFolderPageItem = (
  parentUrl: string,
  seed: IFolderSeed,
  index: number,
): IFolderPickerPageItem => {
  const serverRelativeUrl = joinFolderUrl(parentUrl, seed.name);

  return {
    id: serverRelativeUrl,
    name: seed.name,
    serverRelativeUrl,
    absoluteUrl: `https://contoso.sharepoint.com${encodeURI(serverRelativeUrl)}`,
    itemCount: seed.itemCount,
    timeLastModified: new Date(Date.UTC(2026, 10, 1 + (index % 26))).toISOString(),
    hasSubFolders: (seed.children?.length ?? 0) > 0,
  };
};

/**
 * Mock implementation of the SharePoint folders request used by `FolderPicker`.
 *
 * An empty search lists the direct children of `folderServerRelativeUrl`
 * (default discovery). A non-empty search walks the whole mock tree below that
 * folder, mirroring the production `startswith(ServerRelativeUrl, ...)` scope.
 */
export const mockLoadFolders = async (
  searchText: string,
  skip: number,
  top: number,
  folderServerRelativeUrl: string,
): Promise<IFolderPickerPage> => {
  await delay();

  const parentUrl = folderServerRelativeUrl.replace(/\/+$/, '');
  const term = searchText.trim().toLowerCase();

  const matches: readonly IFolderPickerPageItem[] =
    term.length === 0
      ? (FOLDER_TREE.get(parentUrl) ?? []).map((seed, index) =>
          toFolderPageItem(parentUrl, seed, index),
        )
      : ALL_FOLDER_ENTRIES.filter(
          (entry) =>
            entry.parentUrl === parentUrl ||
            entry.parentUrl.startsWith(`${parentUrl}/`),
        )
          .filter((entry) => entry.seed.name.toLowerCase().includes(term))
          .map((entry, index) => toFolderPageItem(entry.parentUrl, entry.seed, index));

  const start = Math.max(0, skip);
  const page = matches.slice(start, start + top);

  return {
    folders: page,
    hasMore: start + page.length < matches.length,
    consumedHits: page.length,
    total: matches.length,
  };
};

/* ────────────────────────────── Taxonomy ───────────────────────────── */

/** Id of the mock term set offered by the TaxonomyPicker showcase. */
export const MOCK_TERM_SET_ID = 'a1b2c3d4-0000-0000-0000-000000000001';

interface ITermSeed {
  /** Term name. */
  name: string;
  /** Child term names, when the term has children. */
  children?: readonly string[];
}

/**
 * Deterministic term set, keyed by the parent term name (`''` for the root).
 *
 * The root holds enough terms to span several pages at the default page size of
 * 25, so infinite scrolling is observable without expanding anything.
 */
const TERM_TREE: Map<string, readonly ITermSeed[]> = new Map<string, readonly ITermSeed[]>([
  [
    '',
    [
      { name: 'Finance', children: ['Budget', 'Forecast', 'Payroll'] },
      { name: 'Legal', children: ['Contracts', 'Compliance'] },
      { name: 'Marketing', children: ['Campaigns', 'Brand'] },
      { name: 'Engineering', children: ['Architecture', 'Platform'] },
      { name: 'Human Resources', children: ['Onboarding', 'Benefits'] },
      { name: 'Operations', children: ['Logistics', 'Facilities'] },
      { name: 'Procurement', children: ['Suppliers'] },
      { name: 'Product', children: ['Roadmap', 'Research'] },
      { name: 'Sales', children: ['Regions', 'Partners'] },
      { name: 'Support', children: ['Tiers', 'Escalation'] },
      { name: 'Security', children: ['Access', 'Incidents'] },
      { name: 'Data', children: ['Governance', 'Quality'] },
      { name: 'Design', children: ['System', 'Research'] },
      { name: 'Quality Assurance', children: ['Testing', 'Release'] },
      { name: 'Training', children: ['Courses'] },
      { name: 'Communications' },
      { name: 'Facilities' },
      { name: 'Governance' },
      { name: 'Innovation' },
      { name: 'Knowledge Management' },
      { name: 'Partnerships' },
      { name: 'Risk' },
      { name: 'Strategy' },
      { name: 'Sustainability' },
      { name: 'Talent' },
      { name: 'Technology' },
      { name: 'Vendors' },
    ],
  ],
  ['Finance', [{ name: 'Budget', children: ['FY24', 'FY25', 'FY26'] }, { name: 'Forecast' }, { name: 'Payroll' }]],
  ['Legal', [{ name: 'Contracts', children: ['Active', 'Expired'] }, { name: 'Compliance' }]],
  ['Marketing', [{ name: 'Campaigns', children: ['Q1 Launch', 'Q2 Launch'] }, { name: 'Brand' }]],
  ['Engineering', [{ name: 'Architecture', children: ['ADRs', 'Diagrams'] }, { name: 'Platform' }]],
  ['Human Resources', [{ name: 'Onboarding' }, { name: 'Benefits' }]],
  ['Operations', [{ name: 'Logistics' }, { name: 'Facilities' }]],
  ['Procurement', [{ name: 'Suppliers' }]],
  ['Product', [{ name: 'Roadmap' }, { name: 'Research' }]],
  ['Sales', [{ name: 'Regions' }, { name: 'Partners' }]],
  ['Support', [{ name: 'Tiers' }, { name: 'Escalation' }]],
  ['Security', [{ name: 'Access' }, { name: 'Incidents' }]],
  ['Data', [{ name: 'Governance' }, { name: 'Quality' }]],
  ['Design', [{ name: 'System' }, { name: 'Research' }]],
  ['Quality Assurance', [{ name: 'Testing' }, { name: 'Release' }]],
  ['Training', [{ name: 'Courses' }]],
]);

/** Builds a stable, deterministic term GUID from the term path. */
const toTermId = (path: string): string => {
  let hash = 0;
  for (let index = 0; index < path.length; index += 1) {
    hash = (hash * 31 + path.charCodeAt(index)) >>> 0;
  }
  const hex = hash.toString(16).padStart(8, '0');
  return `${hex}-0000-0000-0000-${hex.padStart(12, '0')}`;
};

/** Maps a term seed to the picker's page item shape. */
const toTermPageItem = (
  parentPath: readonly string[],
  seed: ITermSeed,
): ITaxonomyPickerPageItem => {
  const pathSegments = [...parentPath, seed.name];
  const path = pathSegments.join('|');

  return {
    id: toTermId(path),
    name: seed.name,
    path,
    pathSegments,
    childrenCount: seed.children?.length ?? 0,
    isAvailableForTagging: true,
    lastModifiedDateTime: new Date(Date.UTC(2026, 10, 1)).toISOString(),
    labels: [{ name: seed.name, languageTag: 'en-US', isDefault: true }],
  };
};

/**
 * Mock implementation of the term store request used by `TaxonomyPicker`.
 *
 * Honours the same contract as the production implementation: `skip` is a
 * 0-based offset over the unfiltered result set, `top` is the requested page
 * size, and `consumedHits` reports how many raw rows the page covered.
 */
export const mockLoadTerms = async (
  _termSetId: string,
  parentTermId: string | undefined,
  skip: number,
  top: number,
): Promise<ITaxonomyPickerPage> => {
  await delay();

  // The showcase drives the tree by term id, so resolve the id back to a name
  // to look the level up in the deterministic tree.
  const parentName = parentTermId ? TERM_NAME_BY_ID.get(parentTermId) ?? '' : '';
  const parentPath = parentTermId ? TERM_PATH_BY_ID.get(parentTermId) ?? [] : [];
  const seeds = TERM_TREE.get(parentName) ?? [];

  const start = Math.max(0, skip);
  const page = seeds.slice(start, start + top);

  return {
    terms: page.map((seed) => toTermPageItem(parentPath, seed)),
    hasMore: start + page.length < seeds.length,
    consumedHits: page.length,
    total: seeds.length,
  };
};

/** Reverse index from term id to term name, built once from the tree. */
const TERM_NAME_BY_ID: Map<string, string> = new Map<string, string>();
/** Reverse index from term id to its ancestor path, built once from the tree. */
const TERM_PATH_BY_ID: Map<string, readonly string[]> = new Map<string, readonly string[]>();

/** Walks the tree depth-first, indexing every term by its id. */
const indexTerms = (parentName: string, parentPath: readonly string[]): void => {
  for (const seed of TERM_TREE.get(parentName) ?? []) {
    const pathSegments = [...parentPath, seed.name];
    const id = toTermId(pathSegments.join('|'));
    TERM_NAME_BY_ID.set(id, seed.name);
    TERM_PATH_BY_ID.set(id, pathSegments);
    indexTerms(seed.name, pathSegments);
  }
};

indexTerms('', []);

/* ──────────────────────────── TreeControl demo ──────────────────────────── */

/**
 * Root nodes for the standalone `TreeControl` showcase.
 *
 * `hasChildren` is declared up front because the control only renders a chevron
 * for nodes that announce children — the actual children are fetched lazily.
 */
export const MOCK_TREE_NODES: ITreeControlNode[] = (
  FOLDER_TREE.get(MOCK_FOLDER_ROOT) ?? []
).map((seed) => ({
  value: joinFolderUrl(MOCK_FOLDER_ROOT, seed.name),
  text: seed.name,
  secondaryText: `${seed.itemCount} items`,
  hasChildren: (seed.children?.length ?? 0) > 0,
}));

/**
 * Lazy children loader for the standalone `TreeControl` showcase.
 *
 * Mirrors the `loadChildren` contract: `skip` is a 0-based offset and
 * `consumedHits` reports how many raw rows the page covered.
 */
export const mockLoadTreeChildren = async (
  node: ITreeControlNode,
  skip: number,
  top: number,
): Promise<ITreeControlChildrenPage> => {
  await delay();

  const parentUrl = node.value.replace(/\/+$/, '');
  const matches = FOLDER_TREE.get(parentUrl) ?? [];
  const start = Math.max(0, skip);
  const page = matches.slice(start, start + top);

  return {
    nodes: page.map((seed) => ({
      value: joinFolderUrl(parentUrl, seed.name),
      text: seed.name,
      secondaryText: `${seed.itemCount} items`,
      hasChildren: (seed.children?.length ?? 0) > 0,
    })),
    hasMore: start + page.length < matches.length,
    consumedHits: page.length,
  };
};

/* ──────────────────────────── Error demo ──────────────────────────── */

/**
 * Loader that always fails, used to demonstrate the error and retry states.
 *
 * The first `failuresBeforeSuccess` calls reject; afterwards the call is
 * delegated to `mockLoadLists` so the retry button visibly recovers.
 */
export const createFlakyListLoader = (
  failuresBeforeSuccess = 1,
): ((searchText: string, skip: number, top: number) => Promise<IListPickerPage>) => {
  let remainingFailures = failuresBeforeSuccess;

  return async (searchText, skip, top) => {
    await delay(300);

    if (remainingFailures > 0) {
      remainingFailures -= 1;
      throw new Error('Simulated throttling response (429). Please retry.');
    }

    return mockLoadLists(searchText, skip, top);
  };
};

/** Total number of mock rows, useful for showcase copy. */
export const MOCK_COUNTS = {
  sites: ALL_SITES.length,
  teams: ALL_TEAMS.filter((team) => !team.isArchived).length,
  people: ALL_PEOPLE.length,
  channels: CHANNEL_NAMES.filter((channel) => !channel.isArchived).length,
  lists: ALL_LISTS.length,
  fields: ALL_FIELDS.length,
  folders: FOLDER_TREE.get(MOCK_FOLDER_ROOT)?.length ?? 0,
  terms: TERM_TREE.get('')?.length ?? 0,
} as const;
