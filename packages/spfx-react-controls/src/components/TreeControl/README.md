# TreeControl

A standalone, data-source-agnostic tree with per-node lazy loading, infinite
scroll and single or multiple selection.

`TreeControl` renders only the nodes you give it. Children are fetched the first
time a node is expanded, and long levels page in as the user scrolls. Because
each node owns its own state, expanding one node never re-renders — and never
reloads — the rest of the tree.

## Features

- **Per-node lazy loading** — `loadChildren` is called once per node, on first
  expand, and the result is cached until the set of root `nodes` changes.
- **Infinite scroll** — scrolling to the bottom of a node's children requests the
  next page. A "Load more" button is always available as a fallback.
- **No full-list refresh** — each node subscribes to its own state, so a load in
  one branch leaves every other branch untouched.
- **Aligned indentation** — children are indented so their label starts exactly
  where the parent's label starts.
- **Single or multiple selection** — `selectionMode` switches between a circular
  radio-style checkbox and square checkboxes.
- **Controlled or uncontrolled** — `selectedValues` / `expandedValues` make the
  control controlled; `defaultSelectedValues` / `defaultExpandedValues` make it
  uncontrolled.
- **Keyboard support** — ArrowRight expands, ArrowLeft collapses, Enter and Space
  toggle selection.
- **Navigation composition** — set `selectionIndicator="none"` to render a
  keyboard-accessible highlighted-row tree, and use `renderNodeActions` to
  compose menus or commands at the end of each row.
- **Error recovery** — a failed page renders an inline message with a retry
  action instead of breaking the tree.

## Usage

```tsx
import { TreeControl, type ITreeControlNode } from '@spteck/spfx-react-controls';

const nodes: ITreeControlNode[] = [
  { value: 'root', text: 'Root', hasChildren: true },
];

<TreeControl
  nodes={nodes}
  selectionMode="multiple"
  loadChildren={async (node, skip, top) => {
    const page = await fetchChildren(node.value, skip, top);
    return { nodes: page.items, hasMore: page.hasMore };
  }}
  onSelectionChange={(values, selected) => console.log(values, selected)}
/>
```

Also available from the focused entry point `@spteck/spfx-react-controls/tree-control`.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `nodes` | `ITreeControlNode[]` | — | Root nodes. |
| `loadChildren` | `(node, skip, top) => Promise<ITreeControlChildrenPage>` | — | Fetches a page of children for a node. |
| `pageSize` | `number` | `25` | Children requested per page. |
| `selectionMode` | `"single" \| "multiple"` | `"single"` | Selection behaviour. |
| `selectionIndicator` | `"checkbox" \| "none"` | `"checkbox"` | Checkbox or navigation-style highlighted selection. |
| `renderNodeActions` | `(node, context: ITreeControlNodeActionsContext) => ReactNode` | — | Renders actions at the end of each row. `context` has `selected`, `expanded`, and `disabled`. |
| `selectedValues` | `string[]` | — | Controlled selection. |
| `defaultSelectedValues` | `string[]` | `[]` | Initial selection when uncontrolled. |
| `onSelectionChange` | `(values: string[], nodes: ITreeControlNode[]) => void` | — | Fired with the selected values and their nodes. |
| `expandedValues` | `string[]` | — | Controlled expansion. |
| `defaultExpandedValues` | `string[]` | `[]` | Initial expansion when uncontrolled. |
| `onExpandedChange` | `(values: string[]) => void` | — | Fired when the expanded set changes. |
| `indentSize` | `number` | `20` | Indentation per level, in pixels. |
| `disabled` | `boolean` | `false` | Disables interaction. |
| `width` | `string \| number` | — | CSS width. |
| `maxHeight` | `number` | `320` | Max height of the scroll container. |
| `className` | `string` | — | Extra class on the root element. |
| `label` | `string` | — | Visible label. |
| `required` | `boolean` | `false` | Marks the label as required. |
| `ariaLabel` | `string` | `"Tree"` when there is no `label` | Accessible name for the tree. |
| `loadingMessage` | `string` | `"Loading…"` | Shown while a node's first page loads. |
| `loadingMoreMessage` | `string` | `"Loading more…"` | Shown while a further page loads. |
| `loadMoreMessage` | `string` | `"Load more"` | Label of the manual paging button. |
| `errorMessage` | `string` | `"Unable to load items. Please try again."` | Shown when a page fails. |
| `retryMessage` | `string` | `"Retry"` | Label of the retry action. |
| `emptyMessage` | `string` | `"No items to display."` | Shown when `nodes` is empty. |
| `expandNodeLabel` | `string` | `"Expand"` | `aria-label` for the expand action. |
| `collapseNodeLabel` | `string` | `"Collapse"` | `aria-label` for the collapse action. |

## Node shape

```ts
interface ITreeControlNode {
  value: string;
  text: string;
  secondaryText?: string;
  media?: React.ReactNode;
  hasChildren?: boolean;
  children?: ITreeControlNode[];
  disabled?: boolean;
  data?: unknown;
}
```

Set `hasChildren` on nodes whose children are not loaded yet — without it the
node renders as a leaf and gets no chevron. Provide `children` directly to skip
loading for that node.

## Paging contract

`loadChildren` receives `(node, skip, top)` and returns:

```ts
interface ITreeControlChildrenPage {
  nodes: ITreeControlNode[];
  hasMore: boolean;
  consumedHits?: number;
}
```

`skip` advances by `consumedHits` when provided, otherwise by `nodes.length`.
Use `consumedHits` when the backend paginates over raw rows that include items
you filter out — SharePoint folder queries do exactly that.
