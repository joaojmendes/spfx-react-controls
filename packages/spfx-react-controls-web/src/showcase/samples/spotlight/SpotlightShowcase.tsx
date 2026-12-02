import React, { useState } from 'react';
import { Button, Badge, tokens } from '@fluentui/react-components';
import {
  HomeRegular,
  DocumentRegular,
  SettingsRegular,
  SearchRegular,
  AddRegular,
  DeleteRegular,
  PersonRegular,
  MailRegular,
  CalendarRegular,
} from '@fluentui/react-icons';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import {
  spotlightProps,
  spotlightActionDataProps,
} from '../../data/componentProps';
import {
  spotlightBasicCode,
  spotlightGroupedCode,
  spotlightCompoundCode,
  spotlightMultiInstanceCode,
} from '../../data/spotlightShowcaseCodeSamples';
import {
  Spotlight,
  spotlight,
  createSpotlight,
  Stack,
  TypographyControl,
} from '@spteck/spfx-react-controls';
import type {
  ISpotlightActionData,
  SpotlightActions,
} from '@spteck/spfx-react-controls';

/* ─── Sample data ─── */

const basicActions: ISpotlightActionData[] = [
  { id: 'home', label: 'Home', description: 'Go to the home page', leftSection: <HomeRegular />, onClick: () => undefined },
  { id: 'docs', label: 'Documentation', description: 'Browse the documentation', leftSection: <DocumentRegular />, onClick: () => undefined },
  { id: 'settings', label: 'Settings', description: 'Manage your preferences', leftSection: <SettingsRegular />, onClick: () => undefined },
  { id: 'search', label: 'Search', description: 'Search across the app', leftSection: <SearchRegular />, onClick: () => undefined },
  { id: 'profile', label: 'Profile', description: 'View your profile', leftSection: <PersonRegular />, onClick: () => undefined },
  { id: 'mail', label: 'Mail', description: 'Open your mailbox', leftSection: <MailRegular />, onClick: () => undefined, keywords: ['email', 'inbox'] },
  { id: 'calendar', label: 'Calendar', description: 'View your schedule', leftSection: <CalendarRegular />, onClick: () => undefined, keywords: ['schedule', 'events'] },
];

const groupedActions: SpotlightActions[] = [
  {
    group: 'Pages',
    actions: [
      { id: 'g-home', label: 'Home', description: 'Go to the home page', leftSection: <HomeRegular />, onClick: () => undefined },
      { id: 'g-docs', label: 'Documentation', description: 'Browse the docs', leftSection: <DocumentRegular />, onClick: () => undefined },
      { id: 'g-settings', label: 'Settings', description: 'Manage preferences', leftSection: <SettingsRegular />, onClick: () => undefined },
    ],
  },
  {
    group: 'Actions',
    actions: [
      { id: 'g-create', label: 'Create item', description: 'Create a new item', leftSection: <AddRegular />, onClick: () => undefined },
      { id: 'g-delete', label: 'Delete item', description: 'Delete selected item', leftSection: <DeleteRegular />, onClick: () => undefined },
    ],
  },
  {
    group: 'Communication',
    actions: [
      { id: 'g-mail', label: 'Send email', description: 'Compose a new email', leftSection: <MailRegular />, onClick: () => undefined },
      { id: 'g-calendar', label: 'Schedule meeting', description: 'Create a meeting', leftSection: <CalendarRegular />, onClick: () => undefined },
    ],
  },
];

const [compoundStore, compoundActions] = createSpotlight();
const [multiStore1, multiActions1] = createSpotlight();
const [multiStore2, multiActions2] = createSpotlight();

const multiCommandActions: ISpotlightActionData[] = [
  { id: 'm-save', label: 'Save', description: 'Save current document', onClick: () => undefined },
  { id: 'm-undo', label: 'Undo', description: 'Undo last action', onClick: () => undefined },
  { id: 'm-redo', label: 'Redo', description: 'Redo last action', onClick: () => undefined },
];

const multiSearchActions: ISpotlightActionData[] = [
  { id: 's-readme', label: 'README.md', description: 'Project readme', leftSection: <DocumentRegular />, onClick: () => {} },
  { id: 's-package', label: 'package.json', description: 'Package configuration', leftSection: <DocumentRegular />, onClick: () => {} },
  { id: 's-tsconfig', label: 'tsconfig.json', description: 'TypeScript configuration', leftSection: <DocumentRegular />, onClick: () => {} },
];

/* ─── Page ─── */

export const SpotlightShowcase: React.FC = () => {
  const [basicQuery, setBasicQuery] = useState('');
  const [groupedQuery, setGroupedQuery] = useState('');

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Spotlight"
        description="A command center overlay for your application — search, navigate, and trigger actions with keyboard shortcuts."
      />

      {/* Basic */}
      <ShowcaseSection
        title="Spotlight — Basic"
        description="A simple command palette with flat actions, search highlight, and keyboard shortcut (⌘K / Ctrl+K)."
        properties={spotlightProps}
        code={spotlightBasicCode}
      >
        <Stack direction="vertical" gap="m">
          <Spotlight
            actions={basicActions}
            highlightQuery
            shortcut={null}
            nothingFound="No results found"
            query={basicQuery}
            onQueryChange={setBasicQuery}
          />
          <Button
            appearance="primary"
            icon={<SearchRegular />}
            onClick={spotlight.open}
          >
            Open Spotlight (⌘K)
          </Button>
          {basicQuery && (
            <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
              Last query: {basicQuery}
            </TypographyControl>
          )}
        </Stack>
      </ShowcaseSection>

      {/* Grouped actions */}
      <ShowcaseSection
        title="Spotlight — Grouped Actions"
        description="Actions organized into labeled groups. Groups are preserved during filtering."
        properties={spotlightActionDataProps}
        code={spotlightGroupedCode}
      >
        <Stack direction="vertical" gap="m">
          <Spotlight
            actions={groupedActions}
            highlightQuery
            shortcut={null}
            query={groupedQuery}
            onQueryChange={setGroupedQuery}
          />
          <Button appearance="primary" onClick={spotlight.open}>
            Open Grouped Spotlight
          </Button>
        </Stack>
      </ShowcaseSection>

      {/* Compound usage */}
      <ShowcaseSection
        title="Spotlight — Compound API"
        description="Use Spotlight.Root, Spotlight.Search, Spotlight.Action, etc. for full control over layout and rendering."
        code={spotlightCompoundCode}
      >
        <Stack direction="vertical" gap="m">
          <Spotlight.Root store={compoundStore} shortcut={null}>
            <Spotlight.Search placeholder="Type a command…" />
            <Spotlight.ActionsList>
              <Spotlight.ActionsGroup label="Navigation">
                <Spotlight.Action
                  label="Home"
                  description="Go to the home page"
                  leftSection={<HomeRegular />}
                  onClick={() => undefined}
                />
                <Spotlight.Action
                  label="Settings"
                  description="Manage preferences"
                  leftSection={<SettingsRegular />}
                  rightSection={<Badge appearance="outline">⌘,</Badge>}
                  onClick={() => undefined}
                />
              </Spotlight.ActionsGroup>
              <Spotlight.ActionsGroup label="Documents">
                <Spotlight.Action
                  label="New document"
                  description="Create a new document"
                  leftSection={<AddRegular />}
                  onClick={() => undefined}
                />
              </Spotlight.ActionsGroup>
            </Spotlight.ActionsList>
            <Spotlight.Empty>Nothing here…</Spotlight.Empty>
            <Spotlight.Footer>
              <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
                Tip: Use ↑↓ to navigate, Enter to select
              </TypographyControl>
            </Spotlight.Footer>
          </Spotlight.Root>
          <Button appearance="primary" onClick={compoundActions.open}>
            Open Compound Spotlight
          </Button>
        </Stack>
      </ShowcaseSection>

      {/* Multiple instances */}
      <ShowcaseSection
        title="Spotlight — Multiple Instances"
        description="Use createSpotlight() to create independent stores for multiple Spotlight instances with different shortcuts."
        code={spotlightMultiInstanceCode}
      >
        <Stack direction="vertical" gap="m">
          <Spotlight
            store={multiStore1}
            actions={multiCommandActions}
            shortcut={null}
            highlightQuery
          />
          <Spotlight
            store={multiStore2}
            actions={multiSearchActions}
            shortcut={null}
            highlightQuery
          />
          <Stack direction="horizontal" gap="m">
            <Button appearance="primary" onClick={multiActions1.open}>
              Commands (⌘K)
            </Button>
            <Button appearance="secondary" onClick={multiActions2.open}>
              Files (⌘P)
            </Button>
          </Stack>
        </Stack>
      </ShowcaseSection>
    </Stack>
  );
};
