# FolderPicker

A SharePoint folder picker built on the standalone
[`TreeControl`](../TreeControl/README.md). The control owns the SharePoint
folders data source — per-node discovery and server-side pagination — and
delegates the tree rendering to `TreeControl`.

The property surface mirrors the PnP
[`sp-dev-fx-controls-react` `FolderPicker`](https://pnp.github.io/sp-dev-fx-controls-react/controls/FolderPicker/)
so hosts can migrate without changing their code.

## Features

- **Picker only** — the control renders a combobox-like trigger that shows the
  committed selection as tags. Each tag shows the folder's full server-relative
  path (e.g. `/sites/intranet/Shared Documents/Budgets`).
- **Explicit confirmation** — opening the trigger reveals the folder tree plus
  **OK** and **Cancel** actions. Selecting inside the tree only updates a draft;
  **OK** commits it and **Cancel** discards it.
- **Selection persistence** — reopening the picker shows the tree with the
  committed folders already checked, so the host can adjust the selection and
  confirm again.
- **Lazy per-node loading** — expanding a folder fetches only that folder's
  sub-folders, so the rest of the tree is never re-fetched or re-rendered.
- **Infinite scroll** — long levels page in as you scroll to the bottom of the
  node's children.
- **Single or multiple selection** — `selectionMode` switches between replacing
  and accumulating the selection.
- **Reliability** — stale responses are discarded, concurrent duplicate requests
  are prevented, throttling is detected, and state updates stop after unmount.

## Data source

`GET {webAbsoluteUrl}/_api/web/GetFolderByServerRelativeUrl('<folder>')/Folders`
through the SPFx `SPHttpClient`, running as the signed-in user. Results are
therefore trimmed to the folders that user can already access.

The request selects `Name, ServerRelativeUrl, ItemCount, TimeLastModified` and
pages with `$top` / `$skip`.

> SharePoint REST does not expose a `moreResultsAvailable` flag. The data layer
> infers `hasMore` from the page size (a full page implies another page may
> exist) and advances `$skip` by the number of raw rows consumed, not by the
> number of folders returned.

## Usage

```tsx
import { FolderPicker } from '@spteck/spfx-react-controls';

<FolderPicker
  label="Choose a folder"
  rootFolder={{ Name: 'Shared Documents', ServerRelativeUrl: '/sites/intranet/Shared Documents' }}
  onSelect={(folder) => console.log(folder.ServerRelativeUrl)}
/>;
```

Also available from the focused entry point `@spteck/spfx-react-controls/folder-picker`.

The picker resolves the SPFx context from `SPFxControlsProvider`. Pass `context`
explicitly when rendering outside the provider:

```tsx
<FolderPicker context={this.props.context} rootFolder={this.props.rootFolder} onSelect={this.handleSelect} />
```

Selecting several folders:

```tsx
<FolderPicker
  label="Choose folders"
  rootFolder={rootFolder}
  selectionMode="multiple"
  selectedOptions={selected}
  onSelectionChange={setSelected}
/>
```

## Requirements

- Render inside `SPFxControlsProvider` (see [SPFx context and theme](../../spfx/README.md)),
  or pass `context`. The context also provides the default `rootFolder` and
  `siteAbsoluteUrl`.
- SharePoint REST calls run as the signed-in user and need no API permission request.

| Request | Delegated permission |
| --- | --- |
| `GET {siteAbsoluteUrl}/_api/web/GetFolderByServerRelativeUrl('{folder}')/Folders?$select=…&$top=…&$skip=…&$orderby=Name` | None (SharePoint REST) |

## Props

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `context` | `BaseComponentContext` | — | SPFx context. Falls back to `SPFxControlsProvider`. |
| `label` | `string` | — | Label rendered above the picker. |
| `rootFolder` | `IFolderPickerFolder` | root folder of the current web | Lowest folder that can be explored. |
| `siteAbsoluteUrl` | `string` | current web | Absolute URL of the site owning `rootFolder`. |
| `required` | `boolean` | `false` | Marks the label as required. |
| `disabled` | `boolean` | `false` | Disable the picker. |
| `onSelect` | `(folder: IFolderPickerFolder) => void` | — | Fired with the PnP-compatible folder shape when a selection is committed. |
| `selectedOptions` | `IFolderPickerOption[]` | — | Controlled selection, expressed as option objects. |
| `onSelectionChange` | `(selectedOptions: IFolderPickerOption[]) => void` | — | Fired with the resolved option objects when a selection is committed. |
| `placeholder` | `string` | `"Select folders"` | Placeholder shown while nothing is selected. |
| `noResultsMessage` | `string` | `"No folders found"` | Empty-state message. |
| `loadingMessage` | `string` | `"Loading folders…"` | Initial loading message. |
| `loadingMoreMessage` | `string` | `"Loading more folders…"` | Infinite-scroll loading message. |
| `errorMessage` | `string` | — | Message shown when the request fails. |
| `retryMessage` | `string` | `"Retry"` | Label for the retry action. |
| `pageSize` | `number` | `25` | Folders requested per page. |
| `width` | `string \| number` | — | CSS width. |
| `className` | `string` | — | Extra class on the root container. |
| `loadFolders` | `(searchText, skip, top, folderServerRelativeUrl) => Promise<IFolderPickerPage>` | — | Request override for tests / custom routing. |
| `selectionMode` | `"single" \| "multiple"` | `"single"` | Whether the tree allows one or many selected folders. |
| `defaultExpandedValues` | `string[]` | — | Folders expanded on first render (server-relative URLs). |
| `expandedValues` | `string[]` | — | Controlled set of expanded folders. |
| `onExpandedChange` | `(values: string[]) => void` | — | Fired when the set of expanded folders changes. |
| `treeIndentSize` | `number` | `20` | Indentation applied per tree level, in pixels. |

## Behaviour

- The root level is fetched the first time the picker is opened; every other
  level is fetched the first time its parent is expanded and then cached.
- Expanding a node only renders that node's children — the rest of the tree is
  never re-rendered, so there is no loading flash on the whole list.
- Long levels page in as you scroll to the bottom of the node's children.
- Children are indented so their label starts where the parent's label starts.
- SharePoint does not report whether a folder has sub-folders, so every folder
  starts with a chevron and becomes a leaf once a load returns nothing.
- Dismissing a tag removes that folder from the committed selection
  immediately, without opening the tree.

Expansion is uncontrolled by default. Pass `expandedValues` together with
`onExpandedChange` to own it:

```tsx
const [expanded, setExpanded] = useState<string[]>([]);

<FolderPicker
  rootFolder={rootFolder}
  expandedValues={expanded}
  onExpandedChange={setExpanded}
/>
```

## `useFolderPickerTree`

The data hook is exported so hosts can build their own UI on the same data
source.

```tsx
const { nodes, loadChildren, isLoading, error, ensureLoaded, retry } = useFolderPickerTree({
  rootFolderServerRelativeUrl: '/sites/intranet/Shared Documents',
});
```

## Exports

```ts
import {
  FolderPicker,
  useFolderPickerData,
  useFolderPickerTree,
  FOLDER_PICKER_PAGE_SIZE,
} from '@spteck/spfx-react-controls';
```

The REST helpers (`buildFoldersRequestUrl`, `parseFoldersResponse`,
`mergeFolderPages`, `buildFolderPath`, `getParentFolderUrl`) are internal to the
package.

## Known limitations

- SharePoint REST has no `moreResultsAvailable` flag, so `hasMore` is inferred
  from the page size. A page that is exactly full but is the last page causes one
  extra request that returns no rows.
- `ItemCount` is only populated for folders the current user can enumerate; it
  may be absent for some folder types.
- The tree has no search box: it is navigated by expanding nodes.
