/*     Spotlight Showcase — Code Samples     */

export const spotlightBasicCode = `import {
  Spotlight,
  spotlight,
  type ISpotlightActionData,
} from '@spteck/spfx-react-controls';
import { Button } from '@fluentui/react-components';
import {
  HomeRegular,
  DocumentRegular,
  SettingsRegular,
} from '@fluentui/react-icons';

const actions: ISpotlightActionData[] = [
  { id: 'home', label: 'Home', description: 'Go to the home page', leftSection: <HomeRegular />, onClick: () => void('Home') },
  { id: 'docs', label: 'Documentation', description: 'Browse the docs', leftSection: <DocumentRegular />, onClick: () => void('Docs') },
  { id: 'settings', label: 'Settings', description: 'Open settings', leftSection: <SettingsRegular />, onClick: () => void('Settings') },
];

<>
  <Spotlight
    actions={actions}
    highlightQuery
    shortcut="mod+K"
    nothingFound="No results found"
  />
  <Button appearance="primary" onClick={spotlight.open}>
    Open Spotlight (⌘K)
  </Button>
</>`;

export const spotlightGroupedCode = `import {
  Spotlight,
  spotlight,
  type SpotlightActions,
} from '@spteck/spfx-react-controls';
import { Button } from '@fluentui/react-components';

const actions: SpotlightActions[] = [
  {
    group: 'Pages',
    actions: [
      { id: 'home', label: 'Home', description: 'Go to the home page', onClick: () => {} },
      { id: 'settings', label: 'Settings', description: 'Manage preferences', onClick: () => {} },
    ],
  },
  {
    group: 'Actions',
    actions: [
      { id: 'create', label: 'Create item', description: 'Create a new item', onClick: () => {} },
      { id: 'delete', label: 'Delete item', description: 'Delete selected item', onClick: () => {} },
    ],
  },
];

<>
  <Spotlight
    actions={actions}
    highlightQuery
    shortcut="mod+K"
  />
  <Button appearance="primary" onClick={spotlight.open}>
    Open Spotlight
  </Button>
</>`;

export const spotlightCompoundCode = `import {
  Spotlight,
  spotlight,
} from '@spteck/spfx-react-controls';
import { Button, Badge } from '@fluentui/react-components';
import { HomeRegular, SettingsRegular } from '@fluentui/react-icons';

{/* Compound usage gives full control over each part */}
<>
  <Spotlight.Root shortcut="mod+K">
    <Spotlight.Search placeholder="Type a command…" />
    <Spotlight.ActionsList>
      <Spotlight.ActionsGroup label="Navigation">
        <Spotlight.Action
          label="Home"
          description="Go to the home page"
          leftSection={<HomeRegular />}
          onClick={() => void('Home')}
        />
        <Spotlight.Action
          label="Settings"
          description="Manage preferences"
          leftSection={<SettingsRegular />}
          rightSection={<Badge appearance="outline">⌘,</Badge>}
          onClick={() => void('Settings')}
        />
      </Spotlight.ActionsGroup>
    </Spotlight.ActionsList>
    <Spotlight.Empty>Nothing here…</Spotlight.Empty>
    <Spotlight.Footer>
      <span style={{ fontSize: 12 }}>Tip: Use ↑↓ to navigate, Enter to select</span>
    </Spotlight.Footer>
  </Spotlight.Root>
  <Button appearance="primary" onClick={spotlight.open}>
    Open Compound Spotlight
  </Button>
</>`;

export const spotlightMultiInstanceCode = `import {
  Spotlight,
  createSpotlight,
  type ISpotlightActionData,
} from '@spteck/spfx-react-controls';
import { Button } from '@fluentui/react-components';

// Create separate stores for each instance
const [commandStore, commandActions] = createSpotlight();
const [searchStore, searchActions] = createSpotlight();

const commandActions: ISpotlightActionData[] = [
  { id: 'save', label: 'Save', onClick: () => void('Save') },
  { id: 'undo', label: 'Undo', onClick: () => void('Undo') },
];

const searchResults: ISpotlightActionData[] = [
  { id: 'file1', label: 'README.md', onClick: () => {} },
  { id: 'file2', label: 'package.json', onClick: () => {} },
];

<>
  <Spotlight store={commandStore} actions={commandActions} shortcut="mod+K" />
  <Spotlight store={searchStore} actions={searchResults} shortcut="mod+P" />
  <Button onClick={commandActions.open}>Commands (⌘K)</Button>
  <Button onClick={searchActions.open}>Files (⌘P)</Button>
</>`;
