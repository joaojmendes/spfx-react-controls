# TermSetNavigation

A Fluent UI 9 term-set navigation tree with lazy loading, single selection and
optional per-term actions. It reuses this library's taxonomy data hook and
`TreeControl` for hierarchy, paging and selection.

## Import

```tsx
import { TermSetNavigation } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/term-set-navigation`.

## Basic usage

```tsx
import { TermSetNavigation } from '@spteck/spfx-react-controls';
import type { TermSetNavigationTerm } from '@spteck/spfx-react-controls';

const handleSelected = (term: TermSetNavigationTerm): void => {
  console.log(term.id, term.path);
};

<TermSetNavigation
  termSetId="289180a0-4a8b-4f08-ae6e-ea3fb1b669e2"
  label="Navigation"
  onSelected={handleSelected}
/>;
```

Wrap the application in `SPFxControlsProvider`, or pass `context` explicitly.

## Requirements

- Render inside `SPFxControlsProvider` (see [SPFx context and theme](../../spfx/README.md)),
  or pass `context`. Neither is needed when `loadTerms` is supplied.
- SharePoint REST calls run as the signed-in user and need no API permission request.

| Request | Delegated permission |
| --- | --- |
| `GET {webAbsoluteUrl}/_api/v2.1/termStore/sets/{termSetId}/getLegacyChildren` | None (SharePoint REST) |
| `GET {webAbsoluteUrl}/_api/v2.1/termStore/sets/{termSetId}/terms/{termId}/getLegacyChildren` | None (SharePoint REST) |

## Context menu

The action button appears on each term when `showContextMenu` is `true`,
`contextMenuItems` is not empty, and `onSelectedTermAction` is set.

```tsx
<TermSetNavigation
  termSetId="289180a0-4a8b-4f08-ae6e-ea3fb1b669e2"
  showContextMenu
  contextMenuItems={[
    { key: 'add', text: 'Add', iconProps: { iconName: 'Add' } },
    { key: 'edit', text: 'Edit', iconProps: { iconName: 'Edit' } },
    { key: 'remove', text: 'Remove', iconProps: { iconName: 'Delete' } },
  ]}
  onSelected={(term) => console.log('selected', term)}
  onSelectedTermAction={(term, action) => console.log(action, term)}
/>
```

`iconProps.iconName` supports common legacy Fabric names. For new code, prefer
the Fluent UI 2 `icon` property:

```tsx
import { AddRegular } from '@fluentui/react-icons';

const actions = [{ key: 'add', text: 'Add', icon: <AddRegular /> }];
```

## Controlled selection and expansion

```tsx
const [selected, setSelected] = useState<string>();
const [expanded, setExpanded] = useState<string[]>([]);

<TermSetNavigation
  termSetId={termSetId}
  selectedTermId={selected}
  expandedValues={expanded}
  onExpandedChange={setExpanded}
  onSelected={(term) => setSelected(term.id)}
/>;
```

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `context` | `BaseComponentContext` | provider | Explicit SPFx context |
| `themeVariant` | `IReadonlyTheme` | provider theme | Optional SharePoint theme override |
| `termSetId` | `string` | required | Term set GUID, braces optional |
| `showContextMenu` | `boolean` | `false` | Enables per-term actions (also needs `contextMenuItems` and `onSelectedTermAction`) |
| `contextMenuItems` | `ITermSetNavigationAction[]` | `[]` | Fluent UI 2 action definitions |
| `onSelected` | `(term) => void` | — | Term selection callback |
| `onSelectedTermAction` | `(term, key) => void` | — | Term action callback |
| `selectedTermId` | `string` | — | Controlled selected term |
| `defaultSelectedTermId` | `string` | — | Initial uncontrolled selection |
| `defaultExpandedValues` | `string[]` | — | Initially expanded terms |
| `expandedValues` | `string[]` | — | Controlled expansion |
| `onExpandedChange` | `(values) => void` | — | Expansion change callback |
| `languageTag` | `string` | — | Preferred term label language. When omitted or not found, the term's default label is used |
| `pageSize` | `number` | `25` | Terms loaded per node |
| `maxHeight` | `number` | `480` | Maximum tree height |
| `width` | `string \| number` | `'100%'` | Root width |
| `label` | `string` | — | Visible label |
| `ariaLabel` | `string` | label / localized | Tree accessible name |
| `contextMenuAriaLabel` | `string` | localized | Action-button label prefix |
| `noResultsMessage` | `string` | localized | Empty-state message |
| `loadingMessage` | `string` | localized | Loading message |
| `loadingMoreMessage` | `string` | localized | Message shown while more terms load |
| `errorMessage` | `string` | request error | Message shown when the root level fails to load |
| `retryMessage` | `string` | localized | Retry action label |
| `disabled` | `boolean` | `false` | Disables hierarchy and actions |
| `loadTerms` | function | REST loader | Custom term-store data source |
| `className` / `style` | — | — | Root styling hooks |

The default loader uses the SharePoint term store REST API through
`context.spHttpClient`. It lazily requests only the expanded branch and supports
server-side paging through `$skiptoken`.
