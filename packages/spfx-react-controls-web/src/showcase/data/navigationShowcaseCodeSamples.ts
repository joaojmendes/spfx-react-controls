/*     Navigation Showcase — Code Samples     */

export const breadcrumbCode = `import { Breadcrumb } from '@spteck/spfx-react-controls';

<Breadcrumb
  items={[
    { label: 'Home', onClick: () => navigate('/') },
    { label: 'Projects', onClick: () => navigate('/projects') },
    { label: 'Alpha', onClick: () => navigate('/projects/alpha') },
    { label: 'Settings' },
  ]}
  size="medium"
/>`;

export const buttonMenuSelectionCode = `import { ButtonMenu, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

const [selectedMenu, setSelectedMenu] = useState('edit');

const menuOptions = [
  { key: 'edit', text: 'Edit', description: 'Edit the current item' },
  { key: 'duplicate', text: 'Duplicate', description: 'Copy and create new' },
  { key: 'archive', text: 'Archive', description: 'Move to archive' },
  { key: 'delete', text: 'Delete', color: 'red', description: 'Permanently remove' },
];

const selectedOption = menuOptions.find((o) => o.key === selectedMenu) ?? menuOptions[0];

<Stack direction="horizontal" gap="l" alignItems="center" wrap>
  <ButtonMenu
    label="Selected item becomes button text"
    size="medium"
    options={menuOptions}
    value={selectedOption}
    onSelected={(option) => setSelectedMenu(option.key)}
  />
  <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
    Current selection: {selectedMenu}
  </TypographyControl>
</Stack>`;

export const buttonMenuActionCode = `import { ButtonMenu, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

const [lastMenuAction, setLastMenuAction] = useState('none');

const menuOptions = [
  { key: 'edit', text: 'Edit', description: 'Edit the current item' },
  { key: 'duplicate', text: 'Duplicate', description: 'Copy and create new' },
  { key: 'archive', text: 'Archive', description: 'Move to archive' },
  { key: 'delete', text: 'Delete', color: 'red', description: 'Permanently remove' },
];

<Stack direction="horizontal" gap="l" alignItems="center" wrap>
  <ButtonMenu
    label="Fixed button text"
    buttonText="Actions"
    size="medium"
    options={menuOptions}
    onSelected={(option) => setLastMenuAction(option.key)}
  />
  <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
    Last action: {lastMenuAction}
  </TypographyControl>
</Stack>`;

export const buttonMenuStyledCode = `import { ButtonMenu, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

const [lastMenuAction, setLastMenuAction] = useState('none');

const menuOptions = [
  { key: 'edit', text: 'Edit', description: 'Edit the current item' },
  { key: 'duplicate', text: 'Duplicate', description: 'Copy and create new' },
  { key: 'archive', text: 'Archive', description: 'Move to archive' },
  { key: 'delete', text: 'Delete', color: 'red', description: 'Permanently remove' },
];

<Stack direction="horizontal" gap="l" alignItems="center" wrap>
  <ButtonMenu
    label="Styled menu"
    buttonText="Styled actions"
    size="medium"
    options={menuOptions}
    onSelected={(option) => setLastMenuAction(option.key)}
    styles={{
      root: { minWidth: 220 },
      menulist: {
        maxHeight: 220,
        overflowY: 'auto',
        border: '1px solid ' + tokens.colorNeutralStroke2,
        padding: 4,
      },
      menuitem: {
        borderRadius: 6,
      },
    }}
  />
  <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
    Last action: {lastMenuAction}
  </TypographyControl>
</Stack>`;

export const buttonMenuSizeCode = `import { ButtonMenu, Stack } from '@spteck/spfx-react-controls';

const menuOptions = [
  { key: 'edit', text: 'Edit', description: 'Edit the current item' },
  { key: 'duplicate', text: 'Duplicate', description: 'Copy and create new' },
  { key: 'archive', text: 'Archive', description: 'Move to archive' },
  { key: 'delete', text: 'Delete', color: 'red', description: 'Permanently remove' },
];

<Stack direction="horizontal" gap="m" alignItems="center" wrap>
  <ButtonMenu buttonText="Small" size="small" options={menuOptions} onSelected={() => {}} />
  <ButtonMenu buttonText="Medium" size="medium" options={menuOptions} onSelected={() => {}} />
  <ButtonMenu buttonText="Large" size="large" options={menuOptions} onSelected={() => {}} />
</Stack>`;

export const buttonMenuAppearanceCode = `import { ButtonMenu, Stack } from '@spteck/spfx-react-controls';

const menuOptions = [
  { key: 'edit', text: 'Edit', description: 'Edit the current item' },
  { key: 'duplicate', text: 'Duplicate', description: 'Copy and create new' },
  { key: 'archive', text: 'Archive', description: 'Move to archive' },
  { key: 'delete', text: 'Delete', color: 'red', description: 'Permanently remove' },
];

<Stack direction="horizontal" gap="m" alignItems="center" wrap>
  <ButtonMenu buttonText="Primary" apparence="primary" shape="square" options={menuOptions} onSelected={() => {}} />
  <ButtonMenu buttonText="Outline" apparence="outline" shape="square" options={menuOptions} onSelected={() => {}} />
  <ButtonMenu buttonText="Subtle" apparence="subtle" shape="circular" options={menuOptions} onSelected={() => {}} />
  <ButtonMenu buttonText="Transparent" apparence="transparent" shape="circular" options={menuOptions} onSelected={() => {}} />
</Stack>`;

export const buttonMenuCheckboxCode = `import { ButtonMenu } from '@spteck/spfx-react-controls';

const filterOptions = [
  { key: 'active',   text: 'Active',   itemType: 'checkbox' as const },
  { key: 'pending',  text: 'Pending',  itemType: 'checkbox' as const },
  { key: 'archived', text: 'Archived', itemType: 'checkbox' as const, disabled: true },
];

const [selected, setSelected] = useState<string[]>(['active']);

<ButtonMenu
  label="Filters (multi-select)"
  buttonText={selected.length ? \`\${selected.length} filter(s)\` : 'Filters'}
  defaultItemType="checkbox"
  options={filterOptions}
  selectedKeys={selected}
  onSelectionChange={(items) => setSelected(items.map((i) => i.key))}
/>`;

export const buttonMenuItemModeCode = `import { ButtonMenu } from '@spteck/spfx-react-controls';
import { AddRegular, EditRegular, DeleteRegular } from '@fluentui/react-icons';

// "item" mode behaves like a click-action menu, but the trigger reflects the
// last-clicked item (label + icon) when no \`buttonText\` is supplied.
const actions = [
  { key: 'create', text: 'Create new', icon: <AddRegular />,    itemType: 'item' as const },
  { key: 'edit',   text: 'Edit',       icon: <EditRegular />,   itemType: 'item' as const },
  { key: 'delete', text: 'Delete',     icon: <DeleteRegular />, itemType: 'item' as const, secondaryContent: '⌫' },
];

<ButtonMenu
  label="Last-clicked action"
  defaultItemType="item"
  options={actions}
  onSelected={(opt) => void('clicked', opt.key)}
/>`;

export const buttonMenuSectionedCode = `import { ButtonMenu } from '@spteck/spfx-react-controls';

// Mix headers, dividers, radios and items in a single menu.
const sectioned = [
  { key: 'h1', text: 'View',   itemType: 'header' as const },
  { key: 'grid',  text: 'Grid',  itemType: 'radio' as const },
  { key: 'list',  text: 'List',  itemType: 'radio' as const },
  { key: 'board', text: 'Board', itemType: 'radio' as const },
  { key: 'd1', text: '', itemType: 'divider' as const },
  { key: 'h2', text: 'Actions', itemType: 'header' as const },
  { key: 'rename',  text: 'Rename',  itemType: 'item' as const },
  { key: 'archive', text: 'Archive', itemType: 'item' as const },
];

<ButtonMenu
  buttonText="Options"
  options={sectioned}
  onSelected={(opt) => void('selected', opt.key)}
/>`;

export const buttonMenuRenderItemCode = `import { ButtonMenu } from '@spteck/spfx-react-controls';
import { Badge } from '@fluentui/react-components';

const options = [
  { key: 'low',    text: 'Low priority',    itemType: 'radio' as const },
  { key: 'normal', text: 'Normal priority', itemType: 'radio' as const },
  { key: 'high',   text: 'High priority',   itemType: 'radio' as const },
];

<ButtonMenu
  buttonText="Priority"
  options={options}
  onRenderItem={(opt, defaultRender, { isSelected }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      {defaultRender()}
      {isSelected && <Badge appearance="filled" color="brand">selected</Badge>}
    </div>
  )}
  onSelected={(opt) => void('priority', opt.key)}
/>`;

export const customControlBarCode = `import { CustomControlBar, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { Button, Badge, tokens } from '@fluentui/react-components';
import {
  HomeRegular, MailRegular, CalendarRegular, PersonRegular,
  DocumentRegular, ChatRegular, SearchRegular, SettingsRegular,
} from '@fluentui/react-icons';

const [selectedControlId, setSelectedControlId] = useState('home');

const items = [
  { id: 'home', name: 'Home', icon: <HomeRegular /> },
  { id: 'mail', name: 'Mail', icon: <MailRegular /> },
  { id: 'calendar', name: 'Calendar', icon: <CalendarRegular /> },
  { id: 'people', name: 'People', icon: <PersonRegular /> },
  { id: 'documents', name: 'Documents', icon: <DocumentRegular /> },
  { id: 'chat', name: 'Chat', icon: <ChatRegular /> },
  { id: 'search', name: 'Search', icon: <SearchRegular /> },
  { id: 'settings', name: 'Settings', icon: <SettingsRegular /> },
];

<Stack direction="vertical" gap="m">
  <CustomControlBar
    items={items}
    selectedItemId={selectedControlId}
    onSelectedItem={(id) => setSelectedControlId(id)}
    renderControl={(item, isSelected, onClick) => (
      <Button
        appearance={isSelected ? 'primary' : 'subtle'}
        icon={item.icon}
        onClick={onClick}
        size="medium"
      >
        {item.name}
      </Button>
    )}
    theme={theme}
  />
  <Stack
    direction="horizontal"
    gap="s"
    alignItems="center"
    padding="m"
    style={{ borderRadius: 8, background: tokens.colorNeutralBackground3 }}
  >
    {items.find((i) => i.id === selectedControlId)?.icon}
    <TypographyControl fontWeight="semibold">
      {items.find((i) => i.id === selectedControlId)?.name}
    </TypographyControl>
    <Badge appearance="filled" color="informative" style={{ marginLeft: 8 }}>
      Selected
    </Badge>
  </Stack>
</Stack>`;

export const genericOverFlowMenuCode = `import { GenericOverFlowMenu, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { Overflow, OverflowItem, Button, tokens } from '@fluentui/react-components';
import {
  DocumentRegular, MailRegular, ChatRegular, SearchRegular,
  SettingsRegular, CalendarRegular, PersonRegular, HomeRegular,
} from '@fluentui/react-icons';

const actions = [
  { id: 'open', label: 'Open', icon: <DocumentRegular /> },
  { id: 'send', label: 'Send', icon: <MailRegular /> },
  { id: 'chat', label: 'Chat', icon: <ChatRegular /> },
  { id: 'search', label: 'Search', icon: <SearchRegular /> },
  { id: 'settings', label: 'Settings', icon: <SettingsRegular /> },
  { id: 'calendar', label: 'Calendar', icon: <CalendarRegular /> },
  { id: 'profile', label: 'Profile', icon: <PersonRegular /> },
  { id: 'home', label: 'Home', icon: <HomeRegular /> },
];

<Stack direction="vertical" gap="m">
  <Overflow>
    <Stack direction="horizontal" gap="s" overflow="hidden" wrap={false}>
      {actions.map((action) => (
        <OverflowItem key={action.id} id={action.id}>
          <Button
            appearance="subtle"
            icon={action.icon}
            onClick={() => void('Clicked:', action.label)}
          >
            {action.label}
          </Button>
        </OverflowItem>
      ))}
      <GenericOverFlowMenu
        items={actions}
        renderItem={(item) => (
          <Stack direction="horizontal" gap="s" alignItems="center">
            {item.icon} <TypographyControl>{item.label}</TypographyControl>
          </Stack>
        )}
        keyExtractor={(item) => item.id}
      />
    </Stack>
  </Overflow>
  <TypographyControl fontSize="xs" block color={tokens.colorNeutralForeground3}>
    Resize the browser window narrower to see items move into the overflow menu.
  </TypographyControl>
</Stack>`;

export const listToolbarCode = `import { ListToolbar, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import type { IToolbarItem } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';
import {
  AddRegular, EditRegular, DeleteRegular,
  FilterRegular, ArrowSyncRegular, ShareRegular, ArrowDownloadRegular,
} from '@fluentui/react-icons';

const items: IToolbarItem[] = [
  { key: 'new', label: 'New', icon: <AddRegular />, tooltip: 'Create new item',
    onClick: () => void('New'), group: 'actions' },
  { key: 'edit', label: 'Edit', icon: <EditRegular />, tooltip: 'Edit selected',
    onClick: () => void('Edit'), group: 'actions' },
  { key: 'delete', label: 'Delete', icon: <DeleteRegular />, tooltip: 'Delete selected',
    onClick: () => void('Delete'), group: 'actions' },
  { key: 'filter', label: 'Filter', icon: <FilterRegular />, tooltip: 'Filter items',
    onClick: () => void('Filter'), group: 'view' },
  { key: 'refresh', label: 'Refresh', icon: <ArrowSyncRegular />, tooltip: 'Refresh list',
    onClick: () => void('Refresh'), group: 'view' },
];

const farItems: IToolbarItem[] = [
  { key: 'share', label: 'Share', icon: <ShareRegular />, tooltip: 'Share item',
    onClick: () => void('Share') },
  { key: 'export', label: 'Export', icon: <ArrowDownloadRegular />, tooltip: 'Export data',
    onClick: () => void('Export') },
];

<Stack direction="vertical" gap="l">
  {/* Default toolbar */}
  <Stack direction="vertical" gap="s">
    <TypographyControl fontWeight="semibold" fontSize="s">
      Default — grouped items + far items + count badge
    </TypographyControl>
    <Stack
      direction="vertical"
      style={{
        borderRadius: 8,
        overflow: 'hidden',
        border: \`1px solid \${tokens.colorNeutralStroke2}\`,
      }}
    >
      <ListToolbar
        items={items}
        farItems={farItems}
        totalCount={128}
        showGroupDividers
        ariaLabel="Demo toolbar"
      />
    </Stack>
  </Stack>

  {/* Loading state */}
  <Stack direction="vertical" gap="s">
    <TypographyControl fontWeight="semibold" fontSize="s">
      Loading state
    </TypographyControl>
    <Stack
      direction="vertical"
      style={{
        borderRadius: 8,
        overflow: 'hidden',
        border: \`1px solid \${tokens.colorNeutralStroke2}\`,
      }}
    >
      <ListToolbar
        items={items}
        farItems={farItems}
        isLoading
        ariaLabel="Loading toolbar"
      />
    </Stack>
  </Stack>

  {/* Minimal — no far items, no count */}
  <Stack direction="vertical" gap="s">
    <TypographyControl fontWeight="semibold" fontSize="s">
      Minimal — items only, no far items or count badge
    </TypographyControl>
    <Stack
      direction="vertical"
      style={{
        borderRadius: 8,
        overflow: 'hidden',
        border: \`1px solid \${tokens.colorNeutralStroke2}\`,
      }}
    >
      <ListToolbar
        items={[
          { key: 'new', label: 'New Item', icon: <AddRegular />, appearance: 'primary',
            onClick: () => void('New') },
          { key: 'refresh', label: 'Refresh', icon: <ArrowSyncRegular />,
            onClick: () => void('Refresh') },
        ]}
        ariaLabel="Minimal toolbar"
      />
    </Stack>
  </Stack>

  <TypographyControl fontSize="xs" block color={tokens.colorNeutralForeground3}>
    Resize the browser narrower to see items collapse into an overflow menu.
  </TypographyControl>
</Stack>`;

export const navSpfxCode = `
import {
  SPFxControlsProvider,
  LocalizationProvider,
  DefaultLocalizationProvider,
  Stack,
  Breadcrumb,
  ButtonMenu,
  CustomControlBar,
  ListToolbar,
} from '@spteck/spfx-react-controls';

export default class NavWebPart extends BaseClientSideWebPart<{}> {
  public render(): void {
    const appContext = this.context;
    const locale = DefaultLocalizationProvider.detectLocaleFromCulture(
      this.context.pageContext.cultureInfo
    );
    const web = appContext.pageContext?.web;
    const site = appContext.pageContext?.site;

    const element = (
      <SPFxControlsProvider context={appContext}>
        <LocalizationProvider locale={locale}>
          <Stack direction="vertical" gap="m">
            <Breadcrumb
              items={[
                { label: 'SharePoint', onClick: () => window.open(site?.absoluteUrl) },
                { label: web?.title ?? 'Site', onClick: () => window.open(web?.absoluteUrl) },
                { label: 'Documents' },
              ]}
              size="medium"
            />
            <ListToolbar
              items={[
                { key: 'new', label: 'New', icon: 'Add', onClick: () => {} },
                { key: 'upload', label: 'Upload', icon: 'Upload', onClick: () => {} },
              ]}
            />
          </Stack>
        </LocalizationProvider>
      </SPFxControlsProvider>
    );

    ReactDom.render(element, this.domElement);
  }
}`;
export const navigationDrawerCode = `import { Navigation, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import type { INavItem } from '@spteck/spfx-react-controls';
import { Hamburger, Badge, Button, tokens } from '@fluentui/react-components';
import {
  Library24Regular, HomeRegular, MailRegular, CalendarRegular,
  BoardRegular, PeopleTeamRegular, ClipboardTaskListLtrRegular, SettingsRegular,
} from '@fluentui/react-icons';

const [drawerOpen, setDrawerOpen] = useState(true);
const [selectedKey, setSelectedKey] = useState('dashboard');

const items: INavItem[] = [
  { key: 'dashboard', name: 'Dashboard', icon: <HomeRegular />, href: '/dashboard' },
  { key: 'mail', name: 'Mail', icon: <MailRegular />, href: '/mail' },
  { key: 'calendar', name: 'Calendar', icon: <CalendarRegular />, href: '/calendar' },
  {
    key: 'projects',
    name: 'Projects',
    icon: <BoardRegular />,
    children: [
      { key: 'proj-active', name: 'Active', href: '/projects/active' },
      { key: 'proj-archived', name: 'Archived', href: '/projects/archived' },
      { key: 'proj-tasks', name: 'Tasks', href: '/projects/tasks' },
    ],
  },
  {
    key: 'team',
    name: 'Team',
    icon: <PeopleTeamRegular />,
    children: [
      { key: 'team-members', name: 'Members', href: '/team/members' },
      { key: 'team-groups', name: 'Groups', href: '/team/groups' },
    ],
  },
  { key: 'reports', name: 'Reports', icon: <ClipboardTaskListLtrRegular />, href: '/reports' },
  { key: 'settings', name: 'Settings', icon: <SettingsRegular />, href: '/settings' },
];

<Stack
  direction="horizontal"
  style={{
    border: \`1px solid \${tokens.colorNeutralStroke2}\`,
    borderRadius: 8,
    overflow: 'hidden',
    height: 360,
  }}
>
  <Navigation
    open={drawerOpen}
    drawerType="inline"
    size="small"
    items={items}
    selectedKey={selectedKey}
    defaultOpenCategories={['projects']}
    header={<Hamburger onClick={() => setDrawerOpen((o) => !o)} />}
    appItem={{ name: 'My App', icon: <Library24Regular /> }}
    footer={<Badge appearance="outline" size="small" color="informative">v1.0.0</Badge>}
    onNavigate={(key) => setSelectedKey(key)}
  />
  <Stack direction="vertical" gap="s" padding="m" style={{ flex: 1 }}>
    <Stack direction="horizontal" gap="s" alignItems="center">
      {!drawerOpen && (
        <Button appearance="subtle" size="small" onClick={() => setDrawerOpen(true)}>
          Open drawer
        </Button>
      )}
      <TypographyControl fontSize="s" fontWeight="semibold">
        Selected: {selectedKey}
      </TypographyControl>
    </Stack>
    <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
      Full NavDrawer with Hamburger, AppItem, NavDrawerHeader / Body / Footer —
      all native FluentUI 9 components with zero custom CSS overrides.
    </TypographyControl>
  </Stack>
</Stack>`;

export const navigationSmallDensityDrawerCode = `import { Navigation, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import type { INavItem } from '@spteck/spfx-react-controls';
import { Hamburger, Button, tokens } from '@fluentui/react-components';
import {
  Library24Regular, HomeRegular, MailRegular, CalendarRegular,
  BoardRegular, PeopleTeamRegular, ClipboardTaskListLtrRegular, SettingsRegular,
} from '@fluentui/react-icons';

const [isOpen, setIsOpen] = useState(true);
const [selectedKey, setSelectedKey] = useState('dashboard');

const items: INavItem[] = [
  { key: 'dashboard', name: 'Dashboard', icon: <HomeRegular />, href: '/dashboard' },
  { key: 'mail', name: 'Mail', icon: <MailRegular />, href: '/mail' },
  { key: 'calendar', name: 'Calendar', icon: <CalendarRegular />, href: '/calendar' },
  {
    key: 'projects',
    name: 'Projects',
    icon: <BoardRegular />,
    children: [
      { key: 'proj-active', name: 'Active', href: '/projects/active' },
      { key: 'proj-archived', name: 'Archived', href: '/projects/archived' },
      { key: 'proj-tasks', name: 'Tasks', href: '/projects/tasks' },
    ],
  },
  {
    key: 'team',
    name: 'Team',
    icon: <PeopleTeamRegular />,
    children: [
      { key: 'team-members', name: 'Members', href: '/team/members' },
      { key: 'team-groups', name: 'Groups', href: '/team/groups' },
    ],
  },
  { key: 'reports', name: 'Reports', icon: <ClipboardTaskListLtrRegular />, href: '/reports' },
  { key: 'settings', name: 'Settings', icon: <SettingsRegular />, href: '/settings' },
];

<Stack
  direction="horizontal"
  style={{
    border: \`1px solid \${tokens.colorNeutralStroke2}\`,
    borderRadius: 8,
    overflow: 'hidden',
    height: 320,
  }}
>
  <Navigation
    open={isOpen}
    drawerType="inline"
    size="small"
    items={items}
    selectedKey={selectedKey}
    density="small"
    header={<Hamburger onClick={() => setIsOpen((o) => !o)} />}
    appItem={{ name: 'Compact App', icon: <Library24Regular /> }}
    onNavigate={(key) => setSelectedKey(key)}
  />
  <Stack direction="vertical" gap="s" padding="m" style={{ flex: 1 }}>
    <Stack direction="horizontal" gap="s" alignItems="center">
      {!isOpen && (
        <Button appearance="subtle" size="small" onClick={() => setIsOpen(true)}>
          Open drawer
        </Button>
      )}
      <TypographyControl fontSize="s" fontWeight="semibold">
        Selected: {selectedKey}
      </TypographyControl>
    </Stack>
  </Stack>
</Stack>`;

export const navigationControlledDrawerCode = `import { Navigation, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import type { INavItem } from '@spteck/spfx-react-controls';
import { Hamburger, Button, tokens } from '@fluentui/react-components';
import {
  Library24Regular, HomeRegular, MailRegular, CalendarRegular,
  BoardRegular, PeopleTeamRegular, ClipboardTaskListLtrRegular, SettingsRegular,
} from '@fluentui/react-icons';

const [isOpen, setIsOpen] = useState(true);
const [selectedKey, setSelectedKey] = useState('dashboard');
const [openCategories, setOpenCategories] = useState(['projects']);

const items: INavItem[] = [
  { key: 'dashboard', name: 'Dashboard', icon: <HomeRegular />, href: '/dashboard' },
  { key: 'mail', name: 'Mail', icon: <MailRegular />, href: '/mail' },
  { key: 'calendar', name: 'Calendar', icon: <CalendarRegular />, href: '/calendar' },
  {
    key: 'projects',
    name: 'Projects',
    icon: <BoardRegular />,
    children: [
      { key: 'proj-active', name: 'Active', href: '/projects/active' },
      { key: 'proj-archived', name: 'Archived', href: '/projects/archived' },
      { key: 'proj-tasks', name: 'Tasks', href: '/projects/tasks' },
    ],
  },
  {
    key: 'team',
    name: 'Team',
    icon: <PeopleTeamRegular />,
    children: [
      { key: 'team-members', name: 'Members', href: '/team/members' },
      { key: 'team-groups', name: 'Groups', href: '/team/groups' },
    ],
  },
  { key: 'reports', name: 'Reports', icon: <ClipboardTaskListLtrRegular />, href: '/reports' },
  { key: 'settings', name: 'Settings', icon: <SettingsRegular />, href: '/settings' },
];

// Fully controlled — manage selectedKey, openCategories, and compute selectedCategoryKey
<Stack
  direction="horizontal"
  style={{
    border: \`1px solid \${tokens.colorNeutralStroke2}\`,
    borderRadius: 8,
    overflow: 'hidden',
    height: 360,
  }}
>
  <Navigation
    open={isOpen}
    drawerType="inline"
    size="small"
    items={items}
    selectedKey={selectedKey}
    selectedCategoryKey={
      items.find((i) => i.children?.some((c) => c.key === selectedKey))?.key
    }
    openCategories={openCategories}
    header={<Hamburger onClick={() => setIsOpen((o) => !o)} />}
    appItem={{ name: 'My App', icon: <Library24Regular /> }}
    onNavigate={(key) => setSelectedKey(key)}
    onCategoryToggle={(catKey) =>
      setOpenCategories((prev) =>
        prev.includes(catKey) ? prev.filter((k) => k !== catKey) : [...prev, catKey],
      )
    }
  />
  <Stack direction="vertical" gap="s" padding="m" style={{ flex: 1 }}>
    <Stack direction="horizontal" gap="s" alignItems="center">
      {!isOpen && (
        <Button appearance="subtle" size="small" onClick={() => setIsOpen(true)}>
          Open drawer
        </Button>
      )}
      <TypographyControl fontSize="s" fontWeight="semibold">
        Selected: {selectedKey}
      </TypographyControl>
    </Stack>
    <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
      Open categories: {openCategories.join(', ') || 'none'}
    </TypographyControl>
  </Stack>
</Stack>`;

export const navigationSectionHeaderCode = `import { Navigation, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import type { INavItem } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';
import {
  Library24Regular, HomeRegular, MailRegular, BoardRegular,
  ClipboardTaskListLtrRegular, DocumentRegular, PeopleTeamRegular,
  PersonRegular, SettingsRegular,
} from '@fluentui/react-icons';

const [selectedKey, setSelectedKey] = useState('dashboard');

const items: INavItem[] = [
  { key: 'dashboard', name: 'Dashboard', icon: <HomeRegular />, href: '/dashboard' },
  { key: 'mail', name: 'Mail', icon: <MailRegular />, href: '/mail' },
  {
    key: 'workspace',
    name: 'Workspace',
    isSectionHeader: true,
    children: [
      { key: 'ws-projects', name: 'Projects', icon: <BoardRegular />, href: '/projects' },
      { key: 'ws-tasks', name: 'Tasks', icon: <ClipboardTaskListLtrRegular />, href: '/tasks' },
      { key: 'ws-docs', name: 'Documents', icon: <DocumentRegular />, href: '/documents' },
    ],
  },
  {
    key: 'people',
    name: 'People',
    isSectionHeader: true,
    children: [
      { key: 'ppl-team', name: 'Team', icon: <PeopleTeamRegular />, href: '/team' },
      { key: 'ppl-contacts', name: 'Contacts', icon: <PersonRegular />, href: '/contacts' },
    ],
  },
  { key: 'settings', name: 'Settings', icon: <SettingsRegular />, href: '/settings' },
];

<Stack
  direction="horizontal"
  style={{
    border: \`1px solid \${tokens.colorNeutralStroke2}\`,
    borderRadius: 8,
    overflow: 'hidden',
    height: 360,
  }}
>
  <Navigation
    open={true}
    drawerType="inline"
    size="small"
    items={items}
    selectedKey={selectedKey}
    appItem={{ name: 'Section Demo', icon: <Library24Regular /> }}
    onNavigate={(key) => setSelectedKey(key)}
  />
  <Stack direction="vertical" gap="s" padding="m" style={{ flex: 1 }}>
    <TypographyControl fontSize="s" fontWeight="semibold">
      Selected: {selectedKey}
    </TypographyControl>
    <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
      Items grouped under "Workspace" and "People" use isSectionHeader: true,
      rendering as non-collapsible section headers with their children as top-level nav items.
    </TypographyControl>
  </Stack>
</Stack>`;

export const buttonMenuIconOnlyCode = `import { ButtonMenu } from '@spteck/spfx-react-controls';
import { SettingsRegular, MoreVerticalRegular } from '@fluentui/react-icons';

// Pass icon without buttonText → renders as icon-only trigger.
// The label prop is used as aria-label for accessibility.

<ButtonMenu
  icon={<SettingsRegular />}
  label="Settings"
  apparence="subtle"
  options={menuOptions}
  onSelected={(opt) => void(opt.key)}
/>

<ButtonMenu
  icon={<MoreVerticalRegular />}
  label="More actions"
  apparence="transparent"
  shape="circular"
  options={menuOptions}
  onSelected={(opt) => void(opt.key)}
/>`;
