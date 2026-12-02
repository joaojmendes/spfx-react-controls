# Spotlight

A command palette overlay: a search box with a filterable, keyboard-navigable list of actions, opened with a keyboard shortcut (`Ctrl+K` / `Cmd+K` by default) or from code. Use it for quick navigation and commands in SPFx web parts and extensions.

## Features

- Data-driven `Spotlight` component, or compound parts (`Spotlight.Root`, `Spotlight.Search`, `Spotlight.ActionsList`, and so on) for full control of the layout.
- Flat or grouped actions with icons, descriptions, and right-hand content such as shortcut badges.
- Default filter that matches labels first, then descriptions and keywords; custom filters and result limits are supported.
- Keyboard navigation: Arrow Up/Down to move, Enter to run the selected action, Escape or a backdrop click to close.
- Optional highlighting of the search text in action labels.
- Global `spotlight.open()` / `close()` / `toggle()` helpers, or independent instances with `createSpotlight()`.

## Usage

```tsx
import { Spotlight, spotlight, type SpotlightActions } from '@spteck/spfx-react-controls';
import { Button } from '@fluentui/react-components';
import { HomeRegular, PeopleTeamRegular, DocumentRegular } from '@fluentui/react-icons';

const actions: SpotlightActions[] = [
  {
    group: 'Sites',
    actions: [
      {
        id: 'home',
        label: 'Intranet home',
        description: 'contoso.sharepoint.com',
        leftSection: <HomeRegular />,
        onClick: () => window.open('https://contoso.sharepoint.com', '_blank'),
      },
      {
        id: 'hr',
        label: 'Human Resources',
        description: 'Policies, benefits, and leave',
        keywords: ['benefits', 'holidays', 'payroll'],
        leftSection: <PeopleTeamRegular />,
        onClick: () => window.open('https://contoso.sharepoint.com/sites/hr', '_blank'),
      },
    ],
  },
  {
    group: 'Documents',
    actions: [
      {
        id: 'expense-policy',
        label: 'Expense policy',
        leftSection: <DocumentRegular />,
        onClick: () => window.open('https://contoso.sharepoint.com/sites/finance/Shared%20Documents/Expense%20policy.docx', '_blank'),
      },
    ],
  },
];

<>
  <Spotlight actions={actions} highlightQuery limit={10} searchProps={{ placeholder: 'Search sites and documents' }} />
  <Button appearance="primary" onClick={spotlight.open}>
    Search (Ctrl+K)
  </Button>
</>
```

Also available from the focused entry point `@spteck/spfx-react-controls/spotlight`.

### Compound usage

Use the parts directly to build a custom layout. In this mode you render and filter the actions yourself; use `onQueryChange` on `Spotlight.Root` to read the search text.

```tsx
import * as React from 'react';
import { Spotlight, spotlight } from '@spteck/spfx-react-controls';
import { Badge, Button } from '@fluentui/react-components';
import { HomeRegular, SettingsRegular } from '@fluentui/react-icons';

export const CommandPalette: React.FC = () => {
  const [query, setQuery] = React.useState('');
  const commands = [
    { id: 'home', label: 'Home', icon: <HomeRegular />, url: 'https://contoso.sharepoint.com' },
    { id: 'settings', label: 'Site settings', icon: <SettingsRegular />, url: 'https://contoso.sharepoint.com/_layouts/15/settings.aspx' },
  ].filter((c) => c.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <>
      <Spotlight.Root shortcut="mod+K" onQueryChange={setQuery}>
        <Spotlight.Search placeholder="Type a command" />
        {commands.length > 0 ? (
          <Spotlight.ActionsList>
            <Spotlight.ActionsGroup label="Navigation">
              {commands.map((c) => (
                <Spotlight.Action
                  key={c.id}
                  label={c.label}
                  leftSection={c.icon}
                  rightSection={<Badge appearance="outline">Go</Badge>}
                  highlightQuery
                  onClick={() => window.open(c.url, '_blank')}
                />
              ))}
            </Spotlight.ActionsGroup>
          </Spotlight.ActionsList>
        ) : (
          <Spotlight.Empty>No commands match your search</Spotlight.Empty>
        )}
        <Spotlight.Footer>Use the arrow keys to navigate and Enter to select</Spotlight.Footer>
      </Spotlight.Root>
      <Button onClick={spotlight.open}>Open command palette</Button>
    </>
  );
};
```

### Multiple instances

Each `Spotlight` uses the shared default store unless you pass `store`. Create separate stores for independent palettes.

```tsx
import { Spotlight, createSpotlight, type ISpotlightActionData } from '@spteck/spfx-react-controls';
import { Button } from '@fluentui/react-components';

const [peopleStore, peopleSpotlight] = createSpotlight();

const people: ISpotlightActionData[] = [
  { id: 'megan', label: 'Megan Bowen', description: 'MeganB@contoso.com' },
  { id: 'adele', label: 'Adele Vance', description: 'AdeleV@contoso.com' },
];

<>
  <Spotlight store={peopleStore} actions={people} shortcut="mod+shift+P" />
  <Button onClick={peopleSpotlight.open}>Find people</Button>
</>
```

## Props

### `Spotlight`

Accepts all [`Spotlight.Root`](#spotlightroot) props plus the following.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `actions` | `SpotlightActions[]` | — | **Required.** Actions or action groups to display. See [`ISpotlightActionData`](#ispotlightactiondata) and [`ISpotlightActionGroupData`](#ispotlightactiongroupdata). |
| `filter` | `SpotlightFilterFunction` | `defaultSpotlightFilter` | `(query, actions) => SpotlightActions[]`. The default matches labels first, then descriptions and keywords, case-insensitively. |
| `limit` | `number` | `Infinity` | Maximum number of actions shown, across all groups. |
| `highlightQuery` | `boolean` | `false` | Highlight the search text in action labels. |
| `nothingFound` | `React.ReactNode` | Localized "Nothing found" | Content shown when no actions match. |
| `searchProps` | `ISpotlightSearchProps` | — | Props passed to the search box. See [`Spotlight.Search`](#spotlightsearch). |

`query` and `onQueryChange` are optional on `Spotlight`; without `query`, the component manages the search text itself.

### `Spotlight.Root`

Also exported as `SpotlightRoot`. Renders the backdrop and dialog, registers the keyboard shortcut, and provides the store to its children.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | — | Search box, actions list, empty state, footer, or any other content. |
| `store` | `SpotlightStore` | `spotlightStore` | Store for this instance. Create one with `createSpotlight()` or `createSpotlightStore()`. |
| `shortcut` | `string \| string[] \| null` | `'mod+K'` | Shortcut or shortcuts that toggle the spotlight. Combine `mod` (Cmd on macOS, Ctrl elsewhere), `ctrl`, `meta`, `shift`, and `alt` with a key, for example `'mod+shift+P'`. Use `null` to disable. |
| `tagsToIgnore` | `string[]` | `['INPUT', 'TEXTAREA', 'SELECT']` | Element tag names (uppercase) where the shortcut is ignored. The shortcut is also ignored in content-editable elements. |
| `query` | `string` | — | Controlled search text. |
| `onQueryChange` | `(query: string) => void` | — | Called when the search text changes. |
| `clearQueryOnClose` | `boolean` | `true` | Clear the search text when the spotlight closes. |
| `closeOnActionTrigger` | `boolean` | `true` | Close the spotlight after an action runs. Individual actions can override it. |
| `onSpotlightOpen` | `() => void` | — | Called when the spotlight opens. |
| `onSpotlightClose` | `() => void` | — | Called when the spotlight closes. |
| `disabled` | `boolean` | `false` | Render nothing. |
| `forceOpened` | `boolean` | `false` | Keep the spotlight open regardless of its state (useful for testing). |
| `maxWidth` | `number \| string` | `600` | Maximum dialog width. Numbers are pixels. |
| `yOffset` | `number \| string` | `80` | Distance of the dialog from the top of the viewport. Numbers are pixels. |
| `maxHeight` | `number \| string` | `400` | Maximum height of the dialog body when `scrollable` is `true`. Numbers are pixels. |
| `scrollable` | `boolean` | `true` | Limit the dialog height so the actions list scrolls. |
| `className` | `string` | — | Additional CSS class for the dialog surface. |

### `Spotlight.Search`

Also exported as `SpotlightSearch`.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `placeholder` | `string` | Localized "Search…" | Placeholder text. |
| `size` | `'small' \| 'medium' \| 'large'` | `'large'` | Input size. |
| `onChange` | `(value: string) => void` | — | Called when the search text changes. |
| `onKeyDown` | `(event: React.KeyboardEvent<HTMLInputElement>) => void` | — | Called on key down, before the built-in Arrow Up/Down and Enter handling. |
| `className` | `string` | — | Additional CSS class. |

### `Spotlight.Action`

Also exported as `SpotlightAction`.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | — | Action label. |
| `description` | `string` | — | Secondary text shown under the label (one line). |
| `leftSection` | `React.ReactNode` | — | Content on the left, such as an icon. |
| `rightSection` | `React.ReactNode` | — | Content on the right, such as a shortcut badge. |
| `children` | `React.ReactNode` | — | Custom content that replaces the default label, description, and sections. |
| `onClick` | `(event: React.MouseEvent<HTMLButtonElement>) => void` | — | Called when the action is clicked or selected with Enter. |
| `closeSpotlightOnTrigger` | `boolean` | — | Overrides `closeOnActionTrigger` from the root for this action. |
| `highlightQuery` | `boolean` | `false` | Highlight the search text in the label. |
| `className` | `string` | — | Additional CSS class. |

`highlightColor` and `keywords` are declared on `ISpotlightActionProps` but have no effect on this component. Keywords are used by the default filter through `ISpotlightActionData`.

### `Spotlight.ActionsGroup`

Also exported as `SpotlightActionsGroup`.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `label` | `string` | — | Group header. |
| `children` | `React.ReactNode` | — | `Spotlight.Action` elements. |
| `className` | `string` | — | Additional CSS class. |

### `Spotlight.ActionsList`

Also exported as `SpotlightActionsList`. Container for actions and groups; keyboard navigation applies to the actions inside it.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | — | `Spotlight.Action` or `Spotlight.ActionsGroup` elements. |
| `id` | `string` | Generated | Element ID of the list. |
| `className` | `string` | — | Additional CSS class. |

### `Spotlight.Empty`

Also exported as `SpotlightEmpty`.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | — | Content shown when there are no results. |
| `className` | `string` | — | Additional CSS class. |

### `Spotlight.Footer`

Also exported as `SpotlightFooter`.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | — | Footer content. |
| `className` | `string` | — | Additional CSS class. |

## Controlling the spotlight

| Export | Description |
| --- | --- |
| `spotlight` | `{ open, close, toggle }` for the default store. |
| `openSpotlight`, `closeSpotlight`, `toggleSpotlight` | Same functions as `spotlight.open`, `spotlight.close`, and `spotlight.toggle`. |
| `createSpotlight()` | Returns `[store, { open, close, toggle }]` for an independent instance. |
| `createSpotlightStore()` | Returns a new store. |
| `spotlightStore` | The default store. |
| `spotlightActions` | Low-level functions that take a store as their last argument (`open`, `close`, `toggle`, `setQuery`, `selectAction`, `selectNextAction`, `selectPreviousAction`, `triggerSelectedAction`, `clearState`, `setListId`). |
| `useSpotlight(store?)` | Hook that returns the current `ISpotlightState` (`opened`, `selected`, `listId`, `query`, `registeredActions`). |
| `useSpotlightShortcut(shortcut, store?, tagsToIgnore?)` | Hook that registers a toggle shortcut. `Spotlight.Root` already calls it. |
| `defaultSpotlightFilter`, `limitActions`, `isActionsGroup` | Filtering helpers used by `Spotlight`. |

The Jotai atoms backing the store (`openedAtom`, `selectedAtom`, `listIdAtom`, `queryAtom`, `registeredActionsAtom`, `closeOnActionTriggerAtom`, `onQueryChangeCallbackAtom`) are also exported.

## Types

### `ISpotlightActionData`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | — | **Required.** Unique identifier. |
| `label` | `string` | — | Action label. Matched first by the default filter. |
| `description` | `string` | — | Secondary text. Matched by the default filter. |
| `keywords` | `string \| string[]` | — | Extra search terms matched by the default filter (not displayed). |
| `leftSection` | `React.ReactNode` | — | Content on the left, such as an icon. |
| `rightSection` | `React.ReactNode` | — | Content on the right, such as a shortcut badge. |
| `onClick` | `(event: React.MouseEvent<HTMLButtonElement>) => void` | — | Called when the action runs. |
| `group` | `string` | — | Group name. The default filter uses it to regroup matching actions. |
| `closeSpotlightOnTrigger` | `boolean` | — | Overrides the root `closeOnActionTrigger` for this action. |

### `ISpotlightActionGroupData`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `group` | `string` | — | **Required.** Group header. |
| `actions` | `ISpotlightActionData[]` | — | **Required.** Actions in the group. |

`SpotlightActions` is `ISpotlightActionData | ISpotlightActionGroupData`.
