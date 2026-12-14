# DetailsList

A generic, Fluent UI 9 data grid that renders typed items in resizable columns with selection,
grouping, virtualization, and infinite scroll. Use it for list views, document libraries, and
any tabular data where `IColumn<T>` definitions drive the cell rendering.

## Features

- Typed columns (`IColumn<T>`) with `fieldName`, per-column `onRender`, or a shared `onRenderItemColumn`.
- Column widths are clamped to `minWidth` / `maxWidth`; in `justified` layout the free width is
  shared by `flexGrow` (or `targetWidthProportion`).
- Resizable columns: drag the handle, double-click to auto-fit, or use the arrow keys, `Home`, and `End`.
- Optional column reordering by dragging headers, with frozen columns at the start or end.
- None, single, or multiple selection; controlled (`selectedKeys`) or uncontrolled (`defaultSelectedKeys`).
  `Shift`-click selects a range and `Ctrl`/`Cmd`-click toggles a row.
- Keyboard navigation: arrow keys, `PageUp`, `PageDown`, `Home`, `End`; `Space` toggles selection and
  `Enter` invokes the row.
- Collapsible, nested groups.
- Virtualization switches on automatically above 100 items.
- Infinite scroll with `onLoadMore`, plus loading, loading-more, shimmer, and empty states.
- Row drag and drop through `dragDropEvents`.
- Render overrides for rows, cells, headers, group headers, footer, and placeholders.
- Imperative handle (`ref` or `componentRef`) to focus, scroll, resize, and select from code.
- Sorting is not built in: sort `items` yourself and reflect it with `isSorted` / `isSortedDescending`.

## Usage

```tsx
import * as React from 'react';
import { DetailsList, SelectionMode, type IColumn } from '@spteck/spfx-react-controls';

interface IDocument {
  id: number;
  name: string;
  modifiedBy: string;
  modified: string;
  fileSize: number;
}

const documents: IDocument[] = [
  { id: 1, name: 'Q3 Sales Report.xlsx', modifiedBy: 'Megan Bowen', modified: '2026-11-28', fileSize: 48213 },
  { id: 2, name: 'Project Charter.docx', modifiedBy: 'Adele Vance', modified: '2026-11-25', fileSize: 120554 },
  { id: 3, name: 'Onboarding Deck.pptx', modifiedBy: 'Alex Wilber', modified: '2026-11-20', fileSize: 2048771 },
];

const columns: IColumn<IDocument>[] = [
  { key: 'name', name: 'Name', fieldName: 'name', minWidth: 200, flexGrow: 2, isResizable: true, isRowHeader: true },
  { key: 'modifiedBy', name: 'Modified by', fieldName: 'modifiedBy', minWidth: 150, isResizable: true },
  { key: 'modified', name: 'Modified', fieldName: 'modified', minWidth: 110 },
  {
    key: 'fileSize',
    name: 'File size',
    minWidth: 90,
    onRender: (item) => `${Math.round(item.fileSize / 1024)} KB`,
  },
];

export const DocumentList: React.FC = () => (
  <DetailsList
    items={documents}
    columns={columns}
    getKey={(item) => item.id}
    selectionMode={SelectionMode.multiple}
    onSelectionChanged={({ selectedItems }) => console.log(selectedItems.map((item) => item.name))}
    onItemInvoked={(item) =>
      window.open(`https://contoso.sharepoint.com/sites/marketing/Shared%20Documents/${item.name}`, '_blank')
    }
  />
);
```

Also available from the focused entry point `@spteck/spfx-react-controls/details-list`.

Cells render, in order of precedence, the column's `onRender`, then `onRenderItemColumn`, then
`String(item[fieldName])`. Without `getKey`, the item index is used as the key, so pass `getKey`
whenever items can be reordered, filtered, or paged.

### Sorting

```tsx
const [sort, setSort] = React.useState<{ key: keyof IDocument & string; descending: boolean }>({
  key: 'name',
  descending: false,
});

const sortedItems = React.useMemo(
  () =>
    [...documents].sort((left, right) => {
      const result = String(left[sort.key]).localeCompare(String(right[sort.key]), undefined, { numeric: true });
      return sort.descending ? -result : result;
    }),
  [sort],
);

const sortableColumn = (key: keyof IDocument & string, name: string, minWidth: number): IColumn<IDocument> => ({
  key,
  name,
  fieldName: key,
  minWidth,
  isResizable: true,
  isSorted: sort.key === key,
  isSortedDescending: sort.key === key && sort.descending,
  onColumnClick: () =>
    setSort((current) => ({ key, descending: current.key === key ? !current.descending : false })),
});

<DetailsList
  items={sortedItems}
  columns={[sortableColumn('name', 'Name', 200), sortableColumn('modifiedBy', 'Modified by', 150)]}
  getKey={(item) => item.id}
/>;
```

### Infinite scroll

```tsx
const [items, setItems] = React.useState<IDocument[]>(documents);
const [hasNextPage, setHasNextPage] = React.useState(true);

const loadMore = async (): Promise<void> => {
  const nextPage = await fetchNextDocuments(items.length); // your data source
  setItems((current) => [...current, ...nextPage]);
  setHasNextPage(nextPage.length > 0);
};

<DetailsList
  items={items}
  columns={columns}
  getKey={(item) => item.id}
  height={480}
  enableInfiniteScroll
  hasNextPage={hasNextPage}
  onLoadMore={loadMore}
/>;
```

`onLoadMore` is called when the user scrolls within `infiniteScrollThreshold` pixels of the bottom,
at most once per `items.length`. While the returned promise is pending, or while `isLoadingMore` is
`true`, a loading-more row is shown.

### Groups

```tsx
import type { IDetailsListGroup } from '@spteck/spfx-react-controls';

// Items must already be ordered to match the group ranges.
const groups: IDetailsListGroup<IDocument>[] = [
  { key: 'reports', name: 'Reports', startIndex: 0, count: 1 },
  { key: 'projects', name: 'Projects', startIndex: 1, count: 2 },
];

<DetailsList items={documents} columns={columns} groups={groups} getKey={(item) => item.id} />;
```

### Imperative handle

```tsx
import type { IDetailsList } from '@spteck/spfx-react-controls';

const listRef = React.useRef<IDetailsList<IDocument>>(null);

<DetailsList ref={listRef} items={documents} columns={columns} getKey={(item) => item.id} />;

// Later, for example from a toolbar button:
listRef.current?.scrollToIndex(2, 'center');
listRef.current?.setSelectedKeys([1, 3]);
```

## Props

### `DetailsList`

`DetailsList` is generic: `T` is the item type. It also accepts `ref` for the `IDetailsList<T>` handle.

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `readonly T[]` | — | **Required.** Items to render. |
| `columns` | `readonly IColumn<T>[]` | — | **Required.** Column definitions. See [`IColumn<T>`](#icolumnt). |
| `getKey` | `(item: T, index: number) => DetailsListKey` | item index | Returns a stable key per item, used for selection, disabled items, and React keys. |
| `setKey` | `string` | — | When this value changes, uncontrolled selection resets to `defaultSelectedKeys`. |
| `componentRef` | `React.Ref<IDetailsList<T>>` | — | Alternative to `ref` for the imperative handle. |
| `className` | `string` | — | Class name on the root element. |
| `styles` | `IDetailsListStyles` | — | Inline style overrides for the list parts. |
| `height` | `number` | — | Grid height in pixels. When omitted, it is `600` if the list is virtualized or `enableInfiniteScroll` is on; otherwise the grid grows with its rows. |
| `compact` | `boolean` | `false` | Uses 32 px rows instead of 42 px. |
| `layoutMode` | `DetailsListLayoutMode` | `DetailsListLayoutMode.justified` | `justified` spreads free width across columns; `fixedColumns` keeps the configured widths. |
| `constrainMode` | `ConstrainMode` | — | Accepted for API compatibility; not used by the current implementation. |
| `isHeaderVisible` | `boolean` | `true` | Shows the column header row. |
| `selectionMode` | `SelectionMode` | `SelectionMode.multiple` | `none`, `single`, or `multiple`. |
| `checkboxVisibility` | `CheckboxVisibility` | `CheckboxVisibility.onHover` | `onHover` shows row checkboxes on hover or when selected, `always` shows them, `hidden` removes the selection column. |
| `selectedKeys` | `ReadonlySet<DetailsListKey> \| readonly DetailsListKey[]` | — | Controlled selection. Update it from `onSelectionChanged`. |
| `defaultSelectedKeys` | `readonly DetailsListKey[]` | `[]` | Initial selection when uncontrolled. |
| `selectionPreservedOnEmptyClick` | `boolean` | `false` | When `false`, clicking empty space in the list body clears the selection. |
| `isSelectedOnFocus` | `boolean` | `false` | Selects a row when it receives focus. |
| `disabledItemKeys` | `ReadonlySet<DetailsListKey> \| readonly DetailsListKey[]` | — | Keys of rows that cannot be selected. |
| `onSelectionChanged` | `(change: IDetailsListSelectionChange<T>) => void` | — | Called with the selected items and keys after every selection change. |
| `onActiveItemChanged` | `(item: T, index: number, event: React.FocusEvent<HTMLElement>) => void` | — | Called when a row receives focus. |
| `onItemInvoked` | `(item: T, index: number, event: React.SyntheticEvent) => void` | — | Called when a row is double-clicked or `Enter` is pressed on it. |
| `onItemContextMenu` | `(item: T, index: number, event: React.MouseEvent<HTMLElement>) => void \| boolean` | — | Called on right-click. The browser context menu is suppressed unless the callback returns `true`. |
| `onColumnHeaderClick` | `(event: React.MouseEvent<HTMLElement>, column: IColumn<T>) => void` | — | Called when a header is clicked, after the column's own `onColumnClick`. |
| `onColumnHeaderContextMenu` | `(column: IColumn<T>, event: React.MouseEvent<HTMLElement>) => void` | — | Called on header right-click, after the column's own `onColumnContextMenu`. |
| `onColumnResize` | `(column: IColumn<T>, width: number, columnIndex: number) => void` | — | Called with the clamped width whenever a column is resized. |
| `columnReorderOptions` | `IColumnReorderOptions<T>` | — | Enables reordering columns by dragging their headers. |
| `dragDropEvents` | `IDetailsListRowDragDropEvents<T>` | — | Enables row drag and drop. Rows are draggable when this is set, unless `canDrag` returns `false`. |
| `onRenderItemColumn` | `(item: T, index: number, column: IColumn<T>) => React.ReactNode` | — | Cell renderer for columns without their own `onRender`. |
| `onRenderField` | `(props: IDetailsListFieldProps<T>, defaultRender) => React.ReactNode` | — | Wraps or replaces each cell. |
| `onRenderRow` | `(props: IDetailsRowProps<T>, defaultRender) => React.ReactNode` | — | Wraps or replaces each row. |
| `onRenderDetailsHeader` | `(props: IDetailsHeaderProps<T>, defaultRender) => React.ReactNode` | — | Wraps or replaces the header row. |
| `onRenderDetailsFooter` | `(items: readonly T[]) => React.ReactNode` | — | Content rendered after the rows. |
| `groups` | `readonly IDetailsListGroup<T>[]` | — | Group ranges over `items`. See [`IDetailsListGroup<T>`](#idetailslistgroupt). |
| `onToggleGroup` | `(group: IDetailsListGroup<T>, isCollapsed: boolean) => void` | — | Called when a group is expanded or collapsed. |
| `onRenderGroupHeader` | `(props: IDetailsGroupHeaderProps<T>, defaultRender) => React.ReactNode` | — | Wraps or replaces group headers. |
| `enableVirtualization` | `boolean` | — | Forces virtualization on or off. When omitted, the list virtualizes above 100 items. |
| `rowHeight` | `number` | `42` (`32` when `compact`) | Row height in pixels. |
| `groupHeaderHeight` | `number` | `36` | Group header height in pixels. |
| `overscanCount` | `number` | `5` | Extra rows rendered above and below the viewport when virtualized. |
| `initialFocusedIndex` | `number` | `0` | Index of the row that receives keyboard focus when the items first load. |
| `onShouldVirtualize` | `(itemCount: number) => boolean` | — | Decides virtualization; takes precedence over `enableVirtualization`. |
| `enableInfiniteScroll` | `boolean` | `false` | Calls `onLoadMore` when the user scrolls near the bottom. |
| `infiniteScrollThreshold` | `number` | `160` | Distance from the bottom, in pixels, that triggers `onLoadMore`. |
| `onLoadMore` | `() => void \| Promise<void>` | — | Loads the next page. |
| `hasNextPage` | `boolean` | `false` | Must be `true` for `onLoadMore` to be called. |
| `isLoadingMore` | `boolean` | `false` | Shows the loading-more row and blocks further `onLoadMore` calls. |
| `isLoading` | `boolean` | `false` | When `items` is empty, shows a spinner. Providing `loadingMessage` replaces the spinner with that content. |
| `enableShimmer` | `boolean` | `false` | Renders placeholder rows instead of items. |
| `shimmerLines` | `number` | `10` | Number of placeholder rows. |
| `ariaLabelForShimmer` | `string` | — | Grid `aria-label` while placeholders are shown. |
| `onRenderCustomPlaceholder` | `(rowProps: IDetailsListShimmerRowProps<T>, index?: number, defaultRender?) => React.ReactNode` | — | Replaces placeholder rows. |
| `loadingMessage` | `React.ReactNode` | localized "Loading items" | Content shown while loading. When set, it fully replaces the default spinner (e.g. a skeleton). |
| `loadingMoreMessage` | `React.ReactNode` | localized "Loading more items" | Content shown in the loading-more row. |
| `emptyState` | `React.ReactNode` | localized "No items to display" | Content shown when there are no rows. |
| `ariaLabelForGrid` | `string` | localized "Details list" | Grid `aria-label`. |
| `ariaLabelForListHeader` | `string` | localized "Column headers" | Header row group `aria-label`. |
| `ariaLabelForSelectAllCheckbox` | `string` | localized "Select all rows" | Select-all checkbox `aria-label`. |
| `ariaLabelForSelectionColumn` | `string` | localized "Selection" | Selection column `aria-label`. |
| `getRowAriaLabel` | `(item: T) => string` | — | Row `aria-label`. |
| `getRowAriaDescribedBy` | `(item: T) => string \| undefined` | — | Row `aria-describedby`. |

## Types

### `IColumn<T>`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `key` | `string` | — | **Required.** Unique column key. |
| `name` | `string` | — | **Required.** Header text; also the default `aria-label`. |
| `minWidth` | `number` | — | **Required.** Minimum width in pixels. |
| `fieldName` | `keyof T & string` | — | Item property rendered as text when no renderer is set. |
| `maxWidth` | `number` | — | Maximum width in pixels. |
| `currentWidth` | `number` | — | Initial width in pixels (clamped to `minWidth` / `maxWidth`). |
| `flexGrow` | `number` | `1` | Share of free width in `justified` layout. |
| `targetWidthProportion` | `number` | — | Used as the share when `flexGrow` is not set. |
| `ariaLabel` | `string` | — | Header `aria-label`. |
| `className` | `string` | — | Class name on the column's cells. |
| `headerClassName` | `string` | — | Class name on the header cell. |
| `isRowHeader` | `boolean` | — | Renders the cells with `role="rowheader"`. |
| `isResizable` | `boolean` | — | Shows the resize handle. |
| `isMultiline` | `boolean` | — | Lets cell text wrap. |
| `isPadded` | `boolean` | — | Adds extra right padding to the cells. |
| `isSorted` | `boolean` | — | Shows the sort icon and sets `aria-sort`. |
| `isSortedDescending` | `boolean` | — | Shows the descending sort icon. |
| `showSortIconWhenUnsorted` | `boolean` | — | Shows a sort icon even when not sorted. |
| `isFiltered` | `boolean` | — | Shows a filter icon in the header. |
| `isIconOnly` | `boolean` | — | Hides the header text and shows only `icon`. |
| `icon` | `React.ReactNode` | — | Icon rendered in the header. |
| `columnActionsMode` | `ColumnActionsMode` | — | `disabled` disables the header button; `hasDropdown` adds a chevron. |
| `sortAscendingAriaLabel` | `string` | — | `aria-label` of the ascending sort icon. |
| `sortDescendingAriaLabel` | `string` | — | `aria-label` of the descending sort icon. |
| `sortableAriaLabel` | `string` | — | `aria-label` of the sort icon when unsorted. |
| `filterAriaLabel` | `string` | — | `aria-label` of the filter icon. |
| `data` | `unknown` | — | Custom data for your renderers. |
| `onRender` | `(item: T, index: number, column: IColumn<T>) => React.ReactNode` | — | Cell renderer for this column. |
| `onRenderHeader` | `(column: IColumn<T>) => React.ReactNode` | — | Header content renderer. |
| `onColumnClick` | `(event: React.MouseEvent<HTMLElement>, column: IColumn<T>) => void` | — | Called when the header is clicked. |
| `onColumnContextMenu` | `(column: IColumn<T>, event: React.MouseEvent<HTMLElement>) => void` | — | Called on header right-click. |
| `onColumnKeyDown` | `(event: React.KeyboardEvent<HTMLElement>, column: IColumn<T>) => void` | — | Called on header key down. |
| `onColumnResize` | `(width: number) => void` | — | Called with the new width when this column is resized. |

`isGrouped`, `isCollapsible`, and `groupAriaLabel` are part of the interface but are not used by the
current implementation.

### `IDetailsListGroup<T>`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `key` | `string` | — | **Required.** Unique group key. |
| `name` | `string` | — | **Required.** Group header text. |
| `startIndex` | `number` | — | **Required.** Index in `items` of the first item in the group. |
| `count` | `number` | — | **Required.** Number of items in the group. |
| `level` | `number` | `0` | Nesting level, used for indentation. |
| `isCollapsed` | `boolean` | — | Controls the collapsed state. When omitted, the list tracks it internally. |
| `children` | `readonly IDetailsListGroup<T>[]` | — | Nested groups. When set, they are rendered instead of the group's item range. |
| `data` | `unknown` | — | Custom data. |

### `IDetailsList<T>` (imperative handle)

| Method | Description |
| --- | --- |
| `forceUpdate()` | Re-renders the list. |
| `focusIndex(index, scrollToMode?)` | Scrolls to and focuses an item. |
| `scrollToIndex(index, scrollToMode?)` | Scrolls an item into view. `scrollToMode` is `'auto' \| 'top' \| 'bottom' \| 'center'`. |
| `getStartItemIndexInView()` | Returns the index of the first item in view. |
| `updateColumn(column, { width?, newColumnIndex? })` | Resizes and/or moves a column. |
| `getSelectedItems()` | Returns the selected items. |
| `setSelectedKeys(keys)` | Replaces the selection and calls `onSelectionChanged`. |

### `IColumnReorderOptions<T>`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `frozenColumnCountFromStart` | `number` | `0` | Leading columns that cannot be moved. |
| `frozenColumnCountFromEnd` | `number` | `0` | Trailing columns that cannot be moved. |
| `onColumnDragStart` | `(dragStarted: boolean) => void` | — | Called with `true` when a header drag starts and `false` when it ends. |
| `onColumnDrop` | `(details: IDetailsListColumnDragDropDetails<T>) => void` | — | Called after a column is dropped in a new position. |
| `onDragEnd` | `(location: ColumnDragEndLocation) => void` | — | Called when the drag ends, with where it ended. |

### `IDetailsListRowDragDropEvents<T>`

| Property | Type | Description |
| --- | --- | --- |
| `canDrag` | `(item: T, index: number) => boolean` | Whether a row can be dragged. |
| `canDrop` | `(draggedItem: T, targetItem: T, targetIndex: number) => boolean` | Whether a row accepts the dragged row. Defaults to allowing the drop. |
| `onDragStart` | `(item: T, index: number, event: React.DragEvent<HTMLElement>) => void` | Called when a row drag starts. |
| `onDragEnter` | `(item: T, index: number, event: React.DragEvent<HTMLElement>) => void` | Called when a dragged row enters a valid target. |
| `onDragLeave` | `(item: T, index: number, event: React.DragEvent<HTMLElement>) => void` | Called when a dragged row leaves a target. |
| `onDrop` | `(draggedItem: T, targetItem: T, targetIndex: number, event: React.DragEvent<HTMLElement>) => void` | Called when a row is dropped. Reorder `items` here. |
| `onDragEnd` | `(item: T, index: number, event: React.DragEvent<HTMLElement>) => void` | Called when the drag ends. |

### `IDetailsListStyles`

Inline `React.CSSProperties` for `root`, `viewport`, `grid`, `header`, `row`, `cell`, and `groupHeader`.

### Enums

| Enum | Values |
| --- | --- |
| `SelectionMode` | `none`, `single`, `multiple` |
| `CheckboxVisibility` | `onHover`, `always`, `hidden` |
| `DetailsListLayoutMode` | `fixedColumns`, `justified` |
| `ConstrainMode` | `unconstrained`, `horizontalConstrained` |
| `ColumnActionsMode` | `disabled`, `clickable`, `hasDropdown` |
| `ColumnDragEndLocation` | `outside`, `surface`, `header` |
