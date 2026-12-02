# ItemPicker

A generic tag picker built on the Fluent UI 9 `TagPicker`. The host supplies the options and
handles search, paging, and selection, so the picker works with any data source. Options
that declare `children` turn the dropdown into a single-select tree.

## Features

- Multi-select tags with an optional `maxSelectedOptions` limit.
- Debounced `onSearchChange` for host-side filtering or server search.
- Infinite scroll through `onLoadMore` and `pagingInfo`.
- Loading, loading-more, empty, and error states with an optional retry action.
- Option media (for example an `Avatar`), secondary text, and custom tag text or media.
- Tree mode with N-level expand and collapse, keyboard `ArrowRight` / `ArrowLeft`
  expansion, local filtering, and lazy loading of children.
- Labels come from the library localization strings and fall back to English.

## Usage

The picker does not filter flat options itself. Filter or fetch them in `onSearchChange`
and pass the result through `options`. Selected options are removed from the list.

```tsx
import * as React from 'react';
import { Avatar } from '@fluentui/react-components';
import { ItemPicker } from '@spteck/spfx-react-controls';
import type { IItemPickerOption } from '@spteck/spfx-react-controls';

const people: IItemPickerOption[] = [
  { value: 'adelev@contoso.com', text: 'Adele Vance', secondaryText: 'Retail Manager', media: <Avatar name="Adele Vance" size={24} /> },
  { value: 'alexw@contoso.com', text: 'Alex Wilber', secondaryText: 'Marketing Assistant', media: <Avatar name="Alex Wilber" size={24} /> },
  { value: 'meganb@contoso.com', text: 'Megan Bowen', secondaryText: 'Marketing Manager', media: <Avatar name="Megan Bowen" size={24} /> },
];

export const ReviewersField: React.FC = () => {
  const [options, setOptions] = React.useState(people);
  const [selected, setSelected] = React.useState<IItemPickerOption[]>([]);

  const handleSearch = (query: string): void => {
    const term = query.toLowerCase();
    setOptions(people.filter((p) => p.text.toLowerCase().includes(term)));
  };

  return (
    <ItemPicker
      options={options}
      selectedOptions={selected}
      onSelectionChange={setSelected}
      onSearchChange={handleSearch}
      placeholder="Search people…"
      maxSelectedOptions={3}
      width={420}
    />
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/item-picker`.

The selection is controlled: update `selectedOptions` in `onSelectionChange`. When
`maxSelectedOptions` is reached, further additions are ignored; with
`maxSelectedOptions={1}` a new pick replaces the current one.

### Server search and paging

```tsx
import type { IItemPickerOption, IItemPickerPagingInfo } from '@spteck/spfx-react-controls';

const [options, setOptions] = React.useState<IItemPickerOption[]>([]);
const [pagingInfo, setPagingInfo] = React.useState<IItemPickerPagingInfo>({
  hasMore: false,
  isLoading: false,
  isLoadingMore: false,
});

<ItemPicker
  options={options}
  selectedOptions={selected}
  onSelectionChange={setSelected}
  onOpenChange={(open) => open && options.length === 0 && loadFirstPage()}
  onSearchChange={(query) => searchProjects(query)}
  onLoadMore={() => loadNextPage()}
  pagingInfo={pagingInfo}
  errorMessage={loadError}
  onRetry={() => searchProjects('')}
/>;
```

`onLoadMore` fires when the list is scrolled within 100 px of the bottom while
`pagingInfo.hasMore` is `true` and `pagingInfo.isLoadingMore` is `false`. Append the next
page to `options`.

### Tree mode

```tsx
const departments: IItemPickerOption[] = [
  {
    value: 'operations',
    text: 'Operations',
    children: [
      { value: 'finance', text: 'Finance' },
      { value: 'legal', text: 'Legal', secondaryText: 'Contracts and compliance' },
    ],
  },
  { value: 'sales', text: 'Sales', hasChildren: true },
];

<ItemPicker
  options={departments}
  selectedOptions={selected}
  onSelectionChange={setSelected}
  defaultExpandedValues={['operations']}
  onLoadChildren={(node) => loadSubDepartments(node.value)}
  loadingChildrenValues={loadingValues}
  placeholder="Pick a department…"
/>;
```

Tree mode is always single-select. Without `onSearchChange`, typing filters the tree
locally by `text` and `secondaryText` and expands the ancestors of matches. In uncontrolled
expansion mode, the ancestors of the selected node are expanded automatically.
`onLoadChildren` is called once per node, the first time a node without loaded `children`
is expanded.

## Props

### `ItemPicker`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `options` | `IItemPickerOption[]` | — | **Required.** Options shown in the dropdown. |
| `selectedOptions` | `IItemPickerOption[]` | `[]` | Selected options. |
| `onSelectionChange` | `(selectedOptions: IItemPickerOption[]) => void` | — | Called when an option is added or removed. |
| `onSearchChange` | `(searchValue: string) => void` | — | Called with the debounced search text, and with `''` after a selection. |
| `onLoadMore` | `() => void` | — | Called when the user scrolls near the bottom of the list. |
| `onOpenChange` | `(open: boolean) => void` | — | Called when the dropdown opens or closes. |
| `pagingInfo` | `IItemPickerPagingInfo` | — | Loading and paging state. When omitted, all data is assumed to be in `options`. |
| `placeholder` | `string` | `'Search…'` | Input placeholder. |
| `disabled` | `boolean` | `false` | Disables the picker. |
| `maxSelectedOptions` | `number` | — | Maximum number of selected options. Ignored in tree mode. |
| `width` | `string \| number` | — | Width of the root container. |
| `className` | `string` | — | Class name on the root container. |
| `noResultsMessage` | `string` | `'No results found'` | Shown when there are no options. |
| `loadingMessage` | `string` | `'Searching…'` | Shown while `pagingInfo.isLoading` is `true`. |
| `loadingMoreMessage` | `string` | `'Loading more…'` | Shown while more items or tree children load. |
| `errorMessage` | `string` | — | Shown instead of the options when set. |
| `onRetry` | `() => void` | — | Shows a retry action next to `errorMessage`. |
| `retryMessage` | `string` | `'Retry'` | Retry action label. |
| `searchDebounceMs` | `number` | `300` | Debounce delay for `onSearchChange`, in milliseconds. |
| `tagMaxWidth` | `string \| number` | — | Maximum width of tag labels. Longer text is truncated and shown in a tooltip. |
| `tree` | `boolean` | `true` when any option has children | Renders the dropdown as a tree. |
| `defaultExpandedValues` | `string[]` | — | Nodes expanded on first render (uncontrolled). |
| `expandedValues` | `string[]` | — | Expanded nodes (controlled). |
| `onExpandedChange` | `(expandedValues: string[]) => void` | — | Called when a node is expanded or collapsed. |
| `treeIndentSize` | `number` | `20` | Indentation per tree level, in pixels. |
| `selectBranchNodes` | `boolean` | `true` | When `false`, nodes with children only expand and collapse; only leaves can be selected. |
| `expandNodeLabel` | `string` | `'Expand'` | Accessible label of the expand button. |
| `collapseNodeLabel` | `string` | `'Collapse'` | Accessible label of the collapse button. |
| `onLoadChildren` | `(option: IItemPickerOption) => void` | — | Called the first time a node without loaded children is expanded. Add the children to `options`. |
| `loadingChildrenValues` | `string[]` | — | Nodes whose children are loading; they show a loading row. |

Default messages come from the localization strings.

## Types

### `IItemPickerOption`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `value` | `string` | — | **Required.** Unique value. |
| `text` | `string` | — | **Required.** Display text. |
| `secondaryText` | `string` | — | Secondary text shown below `text` in the dropdown. |
| `media` | `React.ReactNode` | — | Media shown in the dropdown, for example an `Avatar`. |
| `tagMedia` | `React.ReactNode` | `media` | Media shown on the selected tag. |
| `tagText` | `string` | `text` | Text shown on the selected tag. |
| `children` | `IItemPickerOption[]` | — | Child options (tree mode). |
| `hasChildren` | `boolean` | — | Shows the expand button before `children` are loaded. |

### `IItemPickerPagingInfo`

| Property | Type | Description |
| --- | --- | --- |
| `hasMore` | `boolean` | More pages are available. |
| `isLoading` | `boolean` | The initial or search load is running. |
| `isLoadingMore` | `boolean` | An additional page is loading. |
