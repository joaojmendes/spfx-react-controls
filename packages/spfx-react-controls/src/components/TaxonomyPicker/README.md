# TaxonomyPicker

A SharePoint taxonomy picker built on the standalone
[`TreeControl`](../TreeControl/README.md). The control owns the term store data
source — per-node discovery and server-side pagination — and delegates the tree
rendering to `TreeControl`.

The picker is scoped to a single term set: pass its id through `termSetId` and
the tree only ever shows terms from that set.

The property surface mirrors the PnP
[`sp-dev-fx-controls-react` `TaxonomyPicker`](https://pnp.github.io/sp-dev-fx-controls-react/controls/TaxonomyPicker/)
so hosts can migrate without changing their code.

## Features

- **Picker only** — the control renders a combobox-like trigger that shows the
  committed selection as tags. Each tag shows the term's full path inside the
  term set (e.g. `Finance|Budget|Q1`).
- **Explicit confirmation** — opening the trigger reveals the term tree plus
  **OK** and **Cancel** actions. Selecting inside the tree only updates a draft;
  **OK** commits it and **Cancel** discards it.
- **Selection persistence** — reopening the picker shows the tree with the
  committed terms already checked, so the host can adjust the selection and
  confirm again.
- **Lazy per-node loading** — expanding a term fetches only that term's children,
  so the rest of the tree is never re-fetched or re-rendered.
- **Infinite scroll** — long levels page in as you scroll to the bottom of the
  node's children.
- **Single or multiple selection** — `selectionMode` switches between replacing
  and accumulating the selection.
- **Language-aware labels** — `languageTag` picks the matching term label and
  falls back to the term's default label.
- **Reliability** — stale responses are discarded, concurrent duplicate requests
  are prevented, throttling is detected, and state updates stop after unmount.

## Data source

`GET {webAbsoluteUrl}/_api/v2.1/termStore/sets/{termSetId}/getLegacyChildren` for
the root level and
`GET {webAbsoluteUrl}/_api/v2.1/termStore/sets/{termSetId}/terms/{termId}/getLegacyChildren`
for deeper levels, through the SPFx `SPHttpClient`, running as the signed-in
user.

`getLegacyChildren` is the term store endpoint that both supports `$skiptoken`
paging and returns the full term projection (`labels`, `childrenCount`,
`isDeprecated`, `isAvailableForTagging`, `lastModifiedDateTime`). The plain
`/terms` collection rejects `$skip` and the `isAvailableForTagging` projection
with `400 Bad Request`, so it is not used.

> The term store pages with an opaque `$skiptoken`, not a numeric offset. The
> data layer reads the token from `@odata.nextLink` and caches it against the
> offset that follows each page, so `TreeControl`'s numeric `skip` still maps to
> the right continuation. `hasMore` is `true` whenever a token is returned.

`termSetId` accepts a GUID with or without braces; it is normalised to the bare,
lower-case form before any request is built.

## Usage

```tsx
import { TaxonomyPicker } from '@spteck/spfx-react-controls';

<TaxonomyPicker
  label="Category"
  termSetId="a1b2c3d4-0000-0000-0000-000000000001"
  onSelect={(term) => console.log(term.id, term.path)}
/>;
```

Also available from the focused entry point `@spteck/spfx-react-controls/taxonomy-picker`.

The picker resolves the SPFx context from `SPFxControlsProvider`. Pass `context`
explicitly when rendering outside the provider:

```tsx
<TaxonomyPicker context={this.props.context} termSetId={this.props.termSetId} onSelect={this.handleSelect} />
```

Selecting several terms:

```tsx
<TaxonomyPicker
  label="Categories"
  termSetId={termSetId}
  selectionMode="multiple"
  selectedOptions={selected}
  onSelectionChange={setSelected}
/>
```

## Requirements

- Render inside `SPFxControlsProvider` (see [SPFx context and theme](../../spfx/README.md)),
  or pass `context`. Neither is needed when `loadTerms` is supplied.
- SharePoint REST calls run as the signed-in user and need no API permission request.

| Request | Delegated permission |
| --- | --- |
| `GET {webAbsoluteUrl}/_api/v2.1/termStore/sets/{termSetId}/getLegacyChildren` | None (SharePoint REST) |
| `GET {webAbsoluteUrl}/_api/v2.1/termStore/sets/{termSetId}/terms/{termId}/getLegacyChildren` | None (SharePoint REST) |

## Props

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `context` | `BaseComponentContext` | — | SPFx context. Falls back to `SPFxControlsProvider`. |
| `termSetId` | `string` | **required** | Id of the term set whose terms are offered. Braces optional. |
| `label` | `string` | — | Label rendered above the picker. |
| `required` | `boolean` | `false` | Marks the label as required. |
| `disabled` | `boolean` | `false` | Disable the picker. |
| `onSelect` | `(term: ITaxonomyPickerTerm) => void` | — | Fired with the PnP-compatible term shape when a selection is committed. |
| `selectedOptions` | `ITaxonomyPickerOption[]` | — | Controlled selection, expressed as option objects. |
| `onSelectionChange` | `(selectedOptions: ITaxonomyPickerOption[]) => void` | — | Fired with the resolved option objects when a selection is committed. |
| `placeholder` | `string` | `"Select terms"` | Placeholder shown while nothing is selected. |
| `noResultsMessage` | `string` | `"No terms found"` | Empty-state message. |
| `loadingMessage` | `string` | `"Loading terms…"` | Initial loading message. |
| `loadingMoreMessage` | `string` | `"Loading more terms…"` | Infinite-scroll loading message. |
| `errorMessage` | `string` | — | Message shown when the request fails. |
| `retryMessage` | `string` | `"Retry"` | Label for the retry action. |
| `pageSize` | `number` | `25` | Terms requested per page. |
| `width` | `string \| number` | — | CSS width. |
| `className` | `string` | — | Extra class on the root container. |
| `languageTag` | `string` | — | Language used to resolve term labels. When omitted or not found, the term's default label is used. |
| `loadTerms` | `(termSetId, parentTermId, skip, top) => Promise<ITaxonomyPickerPage>` | — | Request override for tests / custom routing. |
| `selectionMode` | `"single" \| "multiple"` | `"single"` | Whether the tree allows one or many selected terms. |
| `defaultExpandedValues` | `string[]` | — | Terms expanded on first render (term ids). |
| `expandedValues` | `string[]` | — | Controlled set of expanded terms. |
| `onExpandedChange` | `(values: string[]) => void` | — | Fired when the set of expanded terms changes. |
| `treeIndentSize` | `number` | `20` | Indentation applied per tree level, in pixels. |

## Behaviour

- The root level is fetched the first time the picker is opened; every other
  level is fetched the first time its parent is expanded and then cached.
- Expanding a node only renders that node's children — the rest of the tree is
  never re-rendered, so there is no loading flash on the whole list.
- Long levels page in as you scroll to the bottom of the node's children.
- `childrenCount` decides whether a term renders an expand chevron. When the
  service omits it, the term starts expandable and becomes a leaf once a load
  returns nothing.
- Dismissing a tag removes that term from the committed selection immediately,
  without opening the tree.

Expansion is uncontrolled by default. Pass `expandedValues` together with
`onExpandedChange` to own it:

```tsx
const [expanded, setExpanded] = useState<string[]>([]);

<TaxonomyPicker
  termSetId={termSetId}
  expandedValues={expanded}
  onExpandedChange={setExpanded}
/>
```

## `useTaxonomyPickerTree`

The data hook is exported so hosts can build their own UI on the same data
source. Unlike the component, the hook does not read `SPFxControlsProvider`: pass
`context` and `webAbsoluteUrl`, or a custom `loadTerms` function.

```tsx
const context = useSPFxContext();

const { nodes, loadChildren, isLoading, error, ensureLoaded, retry } = useTaxonomyPickerTree({
  context,
  webAbsoluteUrl: context?.pageContext.web.absoluteUrl,
  termSetId: 'a1b2c3d4-0000-0000-0000-000000000001',
});
```

## Exports

```ts
import {
  TaxonomyPicker,
  useTaxonomyPickerTree,
  loadTermsWithRest,
  TAXONOMY_PICKER_PAGE_SIZE,
} from '@spteck/spfx-react-controls';
```

The REST helpers (`buildTermsRequestUrl`, `parseTermsResponse`, `getTermLabel`,
`mergeTermPages`, `normaliseTermSetId`, `toTaxonomyPickerTerm`) are not exported from the
package root. Import them from the focused entry point
`@spteck/spfx-react-controls/taxonomy-picker`.

## Known limitations

- The term store v2.1 API does not support `$filter` or `$search` on terms, so
  the tree has no search box: it is navigated by expanding nodes.
- Only terms of the configured `termSetId` are reachable; the picker never
  traverses into other term sets.
