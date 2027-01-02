# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- `FlexibleLayout`: grids with any number of columns, for example 48 for finer steps, can be edited at the same width as the default 12. Layouts can have up to 1000 rows (was 200).
- `SiteMegaMenu` / `SiteMegaMenuRoot`: new `showUser` prop (default `false`) shows the signed-in user's avatar at the end of the bar. It opens an account popup with the organization, photo, name, email, and the sign out, account, Microsoft 365 profile, and switch account links. New localized strings in all 46 locales.
- `FlexibleLayout`: items accept an optional `label`, used by screen readers for the item and its handles while editing.
- `SPFxThemeScope`: new component that gives part of an application its own theme, inside `SPFxControlsProvider`.
- `RenderDrawer`: new `modalType` prop for overlay drawers. `"non-modal"` keeps the page usable while the drawer is open.
- `UserCard`: new `showPresence` prop (default `true`) hides the presence badge when presence is not known.
- `SiteMegaMenu` / `SiteMegaMenuRoot` configuration scopes: new `scope` prop (`'tenant' | 'site' | 'local'`, default `'tenant'` — backward compatible) and `configurationId` prop, plus the exported `SiteMegaMenuScope` type. Tenant scope preserves the original App Catalog discovery and `sharePointMegaMenu.json`; site scope stores the same file in the current site's hidden "SharePoint Mega Menu" library; local scope stores `sharePointMegaMenu-{componentId}-{configurationId}.json` (component id from `context.manifest.id`, `configurationId` mandatory and validated as a safe filename segment — missing/invalid values render a localized error with no storage requests). Site/local editing additionally respects the current-site Manage Web permission via a single lightweight effective-permissions probe; configuration and authorization caches are isolated by scope, storage web, file name, and user, and pending saves never redirect after a scope change. New localized strings in all 46 locales.
- `SiteMegaMenu` / `SiteMegaMenuRoot`: SharePoint site header mega menu migrated from the SharePoint Mega Menu application customizer — tenant-driven `IWorkspaceMenuConfig` (brand, options, actions, tools, items with sections/links/badges/footers), audience filtering, permission-aware links with lazy session-cached SharePoint probes, tools popover, menu settings editor with `onConfigChange`, and lazy-loaded popovers. Exposed through the new `./site-mega-menu` entrypoint and the package root export; the private M365 Service Health widget is not part of the public API.
- `SiteMegaMenu` is now the standalone SPFx control (approved public contract): optional `context`, `currentHref`, `title`, `theme`, `locale` and `configurationEditorsGroupIds` props resolved from the prop, the ambient `SPFxControlsProvider` or the source-customizer defaults, delegating to `SiteMegaMenuRoot`; rendered outside SharePoint without a resolvable context it shows an informational message. The controlled presentation moved to the internal `SiteMegaMenuPresentation` (no public export until separately approved). The SPFx SPA showcase (`spfx-showcase-spa`) now renders the real control as its page header.
- `ThemePicker`: new independent, fully controlled single-select theme picker built on `ItemPicker` tree mode — Follow host and Fluent default sources, the curated catalog with palette swatches, consumer-provided and editor-created custom theme groups, typed `IThemeSelection` emission and optional `allowClear`. Exposed through the new `./theme-picker` entrypoint, which also re-exports the shared theme foundation utilities and types.
- `ThemeFoundation`: shared theme layer (models, preset catalog, resolver, validation, ramp utilities, brand-canvas adaptation, document import/export, system dark mode) extracted from ThemeManager and consumed by both ThemePicker and ThemeManager; `duplicateTheme` added with exact ramp/surface preservation and collision-safe `-copy-N` ids.
- `themeManager` localization namespace (57 keys) added to `ILibraryStrings` (required) and translated in all 47 locales; runtime English completion keeps partial overrides safe.
- `ThemeManager`: local theme authoring dialog (`New theme` — name, id and brand color via `InputField`/`ColorPicker`), replacing the external Theme Designer link; explicit import decision dialog (merge themes vs replace full configuration); size-limited import that validates before reading; explicit delete-active protection with a Fluent Light replacement draft.

### Changed

- `SiteMegaMenu`: the menu bar and its loading skeleton have square top corners.
- `ThemeManager` rewritten as a composition of `ThemePicker` + live `ThemePreview` + custom theme section on the serializable `IThemeConfiguration` contract: appearance (light/dark/system/host) and canvas (neutral/brand) are independent draft fields; `previewAppearance` never commits; read-only mode hides all mutation UI while keeping the active (including custom) theme identifiable.
- **Breaking:** `PalettePicker` removed (never published — no deprecated alias); `resolveTheme` accepts an optional `presetCatalog` parameter; `NewThemeDialog` takes `existingThemes` instead of `takenIds`.
- All monorepo packages aligned on version `1.4.0` (library, web showcase and workspace root).

### Fixed

- Inverted themes (`adaptBrandCanvasTheme`): switches, sliders, checked boxes, progress bars and selected brand surfaces are visible on the brand canvas.
- `UserCard`: a card that receives its `user` no longer loads the Microsoft Graph client.
- `ListToolbar`: far items without a visible label are only as wide as their icon, so more of them fit on a phone.
- `FlexibleLayout`: with a gap smaller than 12px, items stack on phones at the same width as with the default gap, and neighbours no longer hide the outline of the selected item.
- `FlexibleLayout`: in edit mode, Enter and Space pressed inside an item reach its content again, so its buttons and text fields work from the keyboard.
- `SiteMegaMenu`: opening a page as a menu manager no longer creates the missing "SharePoint Mega Menu" library. The first save creates it.
- `MegaMenu` / `SiteMegaMenu`: the mobile menu button no longer leaves the screen on narrow phones. The brand shrinks (its title is truncated in `SiteMegaMenu`) and `SiteMegaMenu` actions wrap when they need more than one row.
- Theme preview cards resolved canvas colors through provider-scoped `var(--colorNeutralBackground1)` CSS variables (defect 5.1) — resolution now uses the shared foundation resolver with documented token exceptions only.
- Duplicating a custom theme regenerated its ramp from `brandRamp[80]`, losing hand-tuned ramps (defect 5.2) — duplicates now preserve the exact ramp and surfaces objects.
- Importing a theme file replaced the whole configuration including `applicationId` and selection (defect 5.3) — single-theme files merge, full configurations require an explicit decision, and colliding ids import as copies instead of overwriting.
- `ItemPicker` tree mode swallowed tag dismissal when the tag was the only selected option — dismissing now emits an empty selection (regression test added).

## [1.3.3] - 2026-12-22

### Changed

- `ImageTextOverlay` (IC6 integrated content surface): when the `footer` prop is present, the text surface and the footer now share one painted block — `contentBackground` and `contentPadding` move to a shared wrapper (`data-image-text-overlay-content-surface`) that contains both, the rich text surface becomes transparent and un-padded, and buttons/footers move, resize and adapt to the block width together with the text. The no-footer rendering path is unchanged.

## [1.3.2] - 2026-12-22

### Added

- `InputField`: new optional `maxLength` and `onChangeRaw` props (backward compatible), README documentation and dedicated tests.

### Changed

- Architecture-audit (AR2–AR4) compliance pass: `CallToActionGroup` editor now composes `InputField`/`DropDownField`/`RenderLabel`; `Skeleton` aligned with Fluent UI v9 theme tokens; inline interfaces extracted to dedicated `I*.ts` files across `TextControl` (31), `CompanyDirectory` (10), `OrganizationChart` (6), `PhotoAlbum` (8), `Dashboard` (3), `FieldCollectionData` (1) and `CallToActionGroup`, with backward-compatible re-exports keeping every existing contract unchanged.
- `CallToActionGroup`: new optional `interactionDisabled` prop, independent of `editable`. When enabled, the group keeps its normal view presentation but blocks URL navigation (click and Enter) and host action execution, and shows no editing controls; the root element carries `data-call-to-action-group="disabled"`.

- `CallToActionGroup`: the edit mode now renders a **section layout** — a header row with the localized group title ("Call actions") on the start edge and the labeled primary Add button on the end edge, with the item list (reorder/duplicate/edit/remove) below; the view action-button row is not rendered while editing. Opening the editor form inside a scrollable host (`.fui-PanelContent`) scrolls the form into view automatically. Adds one new localization string (`groupTitle`) to all 47 locales.
- `CallToActionGroup`: edit-mode property management — accessible **reorder** via a dnd-kit drag handle (pointer drag plus keyboard: space to lift, arrows to move, space to drop, following the repository's FieldCollectionData pattern) and **duplicate** (a copy with a fresh stable id inserted immediately after the original, preserving every other field including the host `actionId`, capped at the collection limit). Reorder and duplicate emit through `onChange` with the new array and never exist in view-only rendering. Adds two localized strings (`duplicate`, `dragHandle` with a `{0}` label placeholder) to all 47 locales; the pure list operations (`moveCallToActionItem`, `reorderCallToActionItemsById`, `duplicateCallToActionItem`) are exported from the `call-to-action-group` entrypoint.
- `CallToActionGroup`: new independent, reusable control — an ordered, serializable group of call-to-action buttons and links. Presentation is separated from action behavior: items with a `url` navigate through semantic anchors (same-window or new-window) and never dispatch a host action, while buttons with only a host-owned `actionId` dispatch it exactly once (never inferred from the id or URL). Includes strict URL sanitization (protocol allowlist, oversized URLs rejected rather than truncated, malformed persisted JSON handled without throwing), a required-destination validation in the inline editor (label, type, size and appearance for buttons, destination URL and IconPicker icon for both types), stable id/`actionId` preservation when editing, accessible add/edit/remove chrome, nothing navigates or fires in edit mode, container-aware full-width layout measured with a ResizeObserver (never the viewport), and themable styling built exclusively on Fluent UI v9 tokens. Exposed through the barrel export and the new `./call-to-action-group` entrypoint, with a new `destinationRequired` localization string (plus the updated `url` label) included in all 47 supported locales.
- `ImageTextOverlay`: new control that composes rich text content over a background image, built on the TextControl contract. Supports nine anchored content positions, responsive and fixed layout modes, a scrim overlay, read-only rendering, and free positioning/resizing (drag and keyboard, edge-based width resize with per-axis travel gating) using Fluent UI v9 tokens. Exposed through the barrel export and the new `./image-text-overlay` entrypoint, with three new optional `textControl` localization strings (`moveOverlayContent`, `resizeOverlayLeft`, `resizeOverlayRight`) included in all supported locales. Additive optional `appearance` (`'default' | 'overlay'`), `contentColor`, and `padding` props on `TextControlContent` enable the overlay surface without changing default TextControl rendering.
- `useBrandCenterFonts`: session-scoped font cache (`brandCenterFontCache`) with a typed `IBrandCenterFontsCacheEntry` model, so repeated hook consumers reuse one validated Brand Center fetch per session instead of refetching on every mount (cache and regression test suites cover the new behavior).
- `useBrandCenterFonts`: hardened font metadata validation that defensively parses `FontFaces` values (including the non-array shape returned by some tenants) and guards against late responses after unmount or authorization errors, preventing corrupted or post-teardown state updates.

- `ImageTextOverlay`: new optional `footer` prop — content rendered inside the overlay's content block, directly below the rich text surface (e.g. a call-to-action button group). The footer follows the content position and the free-layout block, is never serialized into the document and never enters the editing surface.
- `CallToActionGroup`: **live editor preview** — the inline add/edit form now renders a non-interactive live preview of the item being edited through the exact same per-item renderer (`CallToActionGroupItemView`) the view mode uses, so label, type, size, appearance, icon, destination URL and open-in-new-window changes are reflected instantly with zero duplicated styling logic. The preview is non-interactive on four layers (`inert`, `pointer-events: none`, `aria-hidden`, capture-phase activation blocking), never navigates and never dispatches host actions; unsafe destinations fall back to the non-navigating presentation instead of embedding an unsafe href. Adds one `preview` localization string to all 46 supported locales.
- `CallToActionGroup`: new optional `onEditorStateChange` prop with the new `ICallToActionGroupEditorState` type (`{ open, dirty }`, exported from the barrel and the `call-to-action-group` entrypoint) — reports the inline editor session on mount, open/close and every dirty transition (never in view mode) so hosts can guard their own primary actions (e.g. a property drawer Save) against silently discarding unconfirmed edits. The editor tracks dirtiness by comparing every raw field against the values its session mounted with; reverting a change clears the flag, and confirm/cancel/unmount always reset it.

### Fixed

- `CallToActionGroup`: sanitizer regression — an explicitly supplied invalid, malformed, non-string, blank or oversized `url` now rejects the item even when a valid `actionId` exists, so navigation is never silently converted into a host action. Only an absent `url` (`undefined`/`null`) falls back to a button's host `actionId`.
- `CallToActionGroup`: long button labels (including multi-line wrapped labels at 280/320/390px containers) no longer clip — action buttons and semantic-anchor buttons grow vertically (`min-height` instead of a fixed height, wrapping text) instead of overflowing their fixed single-line box.
- `CallToActionGroup`: the edit-mode Add control is now a primary, medium Fluent UI v9 button with a **visible** localized "Add action" label (plus the `AddRegular` icon), left-aligned and wrap-safe at narrow widths, replacing the icon-only transparent button. Maximum-item and open-form restrictions are unchanged; all 47 locales already provided the label string.
- `useBrandCenterFonts`: late authorization failures observed after the initial load no longer surface as errors once the component has unmounted or a successful response has already been processed.
- Web showcase: sample section cards no longer collapse and clip their content at small viewport heights (they keep their natural height as flex children of the scrollable main area, so all content and the footer actions stay reachable).
- `CallToActionGroup`: edit-mode previews of navigating items keep icon and label centered (inline-flex placeholder with theme-token spacing), matching the Fluent button presentation.

## [1.3.1] - 2026-12-17

### Fixed

- `useBrandCenterFonts`: Brand Center fonts now load on real tenants. The Brand Fonts library metadata columns are queried and mapped with their REST field names (`OData__SPFontFamilyName`, `OData__SPFontFaces`, `OData__SPFontVisible`) instead of the raw internal names, which failed with HTTP 400 ("The field or property '_SPFontFamilyName' does not exist") and silently disabled invisible-font filtering. The hook's public API and fallback behavior are unchanged.

## [1.3.0] - 2026-12-17

> **Known limitation:** live SharePoint Brand Center validation against a real
> tenant is still pending for the TextControl font family picker (`isFallback`
> classification and grouping are validated with unit and E2E tests only, not
> against Brand Center content on a real tenant).

### Added

- `useBrandCenterFonts`: the Fluent UI default fonts returned when Brand Center is unavailable are flagged with `isFallback: true` on `IBrandCenterFont`. `TextControlProps.fontFamilies` classifies these entries as system fonts automatically (preserving their original CSS font stacks and deduplication), so the hook result can be passed straight through without host-side filtering.
- `TextControl`: font family picker between the block style and font size controls. The picker lists the Default (inherited) font, SharePoint Brand Center fonts, standard system fonts, and host-provided custom fonts, each rendered in its own typeface. Available fonts are supplied by the consuming application through the new backward-compatible `fontFamilies` prop (accepts `IBrandCenterFont[]` from `useBrandCenterFonts` and `ITextControlFont` descriptors), so TextControl remains independent of SharePoint and storage. Supports current selection, mixed-selection indication, keyboard navigation, de-duplication by family name, HTML/JSON persistence via the TipTap `textStyle` mark, read-only rendering, undo/redo, and Format Painter (font families are copied, pasted, and cleared with the replace-semantics snapshot). Custom font registration (FontFace API, `SiteAssets/SPTECK/Fonts`) is prepared in the API but not implemented in this release.

### Changed

- `TextControl`: the Format Painter paste now uses replace semantics consistent with Word/SharePoint — applying a copied snapshot applies the captured formatting and removes formatting that is absent from the snapshot (bold, italic, underline, strike, color, highlight, font size, font family), so repeated pastes stay idempotent.
- `TextControl`: the content wrapper now carries the base font family instead of the inner `.ProseMirror` element, so a host-provided `fontFamily` prop is inherited by the editor content instead of being overridden by the Fluent base font.

### Fixed

- `TextControl`: the font family picker no longer reports a false "Mixed" state when a selection contains equivalent representations of the same family (e.g. `Georgia` vs `"Georgia", serif`) or only whitespace between differently marked runs. Mixed-selection detection now compares normalized family keys while applying keeps the original CSS value.
- `TextControl`: the font family picker highlights the stored font when the persisted value differs from the option value (quotes, casing, or fallback stacks) by matching options through normalized keys.
- `TextControl`: the Format Painter now removes a font family across heterogeneous target selections — the removal check inspects the whole selection with a dedicated detection scan (separate from the visible font state, including whitespace-only text nodes) instead of only the first `textStyle` mark, so fonts stored on later marks or on unmarked-appearing whitespace are cleared with replace semantics.
- `TextControl`: the toolbar viewport hid the horizontal scrollbar, so commands beyond the visible width (e.g. the font size picker) were undiscoverable in narrow containers. It now shows a thin (6px), neutral-gray scrollbar that darkens on hover.
- Scrollbars across `TextControl`, the showcase shell, and the SPFx showcase web part are unified to a thin, neutral 6px bar. The standard `scrollbar-width`/`scrollbar-color` properties no longer apply in Chromium (setting them causes Chrome to ignore the `::-webkit-scrollbar` rules and fall back to the default ~11px bar); they are retained behind `@supports not selector(::-webkit-scrollbar)` for Firefox.
- The showcase web part no longer maps the tenant theme palette onto the scrollbar CSS variables, which rendered all scrollbars in the tenant brand color (e.g. teal).
- Scrollable containers show a soft edge shadow while more content is available, so scrollability is discoverable even when the OS uses overlay scrollbars.

## [1.2.1] - 2026-12-14

### Fixed

- `CompanyDirectory`: seeding the host atom in an effect keyed on the props object caused an infinite render loop whenever the control was mounted, because hosts subscribe to that atom and re-render with new props on every write. The loop starved all click handling in the hosting SPA (e.g. navigation stopped responding after visiting the control). The seed now runs only when an individual prop value changes and merges into the previous state instead of replacing it.

## [1.2.0] - 2026-12-14

### Added

- `OrganizationChart`: interactive organisation chart control migrated from `@spteck/m365-widgets`. Renders the reporting hierarchy from Microsoft Graph with grid and hierarchical views, person cards with contact actions (chat, mail, call, video), direct reports and peers panels, user picker, attribute rendering, Graph-backed search, IndexedDB caching, and full localization across all 46 bundled locales.
- `CompanyDirectory`: people directory control migrated from `@spteck/m365-widgets`. Card grid and DetailsList views over the Graph `/users` directory with avatar photos, debounced server-side search, AI-assisted filtering, per-person actions menu, skeleton loading, infinite scroll pagination, and full localization across all 46 bundled locales.

### Fixed

- `Actions` menus in `OrganizationChart` and `CompanyDirectory` person cards and list rows: the "more" icons are now created once at module scope. Recreating the composed icon component on every render replaced the rendered SVG between pointer down and pointer up, which suppressed the synthesized click event and prevented the Fluent UI menu from opening in real browsers.
- `CompanyDirectory` list view: column resize handles now render. The columns declared `resizable` instead of `isResizable`, so resizing was silently disabled.
- `CompanyDirectory` list view skeleton: removed duplicated invalid `css` props on plain `div` elements and moved the mobile media queries into the Emotion style classes.
- `DetailsList`: a custom `loadingMessage` now replaces the default loading spinner instead of rendering both at the same time. The `CompanyDirectory` list shows only its skeleton while the initial page loads.

## [1.1.0] - 2026-12-10

### Added

- `Dashboard` now accepts `enableSmartPacking` to fill available grid gaps at each container width. The option defaults to `false`.

### Fixed

- `Dashboard` preserves configured card sizes across viewport changes. Explicit resizes use the same validated size for rendering and persistence. Smart packing also supports saving and restoring configured sizes and order in IndexedDB.
- npm package: removed the explicit `./survey` export entry, which pointed to files absent from the package.

## [1.0.2] - 2026-12-04

### Added

- `Placeholder`: Fluent 2 empty state for web parts that need setup. The classic layout centers the icon and heading above the description and primary action. The control supports PnP-compatible props, three layouts, three sizes, badge and footer slots, and a reduced-motion-aware entrance fade. It follows the active SharePoint theme and supports all 46 bundled locales. Also available from `@spteck/spfx-react-controls/placeholder`.
- `PeoplePicker`: Fluent UI 9 people picker built on the generic `ItemPicker` and the Microsoft Graph `/users` directory endpoint. Supports default discovery, debounced server-side search over display name, e-mail and UPN, infinite-scroll pagination, single or multiple selection with `maxSelectedOptions`, security-trimmed results, profile photos via SharePoint `userphoto.aspx` (with initials fallback), loading/empty/error/retry states, and a custom `searchPeople` loader override. Adds a dedicated `peoplePicker` localization namespace completed for all 46 locales.
- `Progress`: Fluent UI 9 control that shows the progress of multiple sequentially executed actions. Renders an overall `ProgressBar` with percentage and optional indeterminate animation, per-action states (not started, in progress, finished, errored) with a spinner in the active action, optional sub-action labels and error messages, success/error/in-progress icon overrides, long running text with a configurable delay, a scrollable fixed-height actions area, and localized strings. Uses the library `Stack` and `TypographyControl` controls. Provide `actions` and advance `currentActionIndex`; the control does not execute the actions.
- `ContentTypePicker`: Fluent UI 9 picker for site, list, and library content types. Supports single and multiple selection, debounced search, infinite scroll, OData filters, a custom catalog loader, and localized labels in all 46 bundled locales.
- `ItemPicker`: use `ariaLabel` to give the search input an accessible name specific to your picker.

### Fixed

- `ItemPicker` and `PeoplePicker`: display the retry action in Swedish.
- Showcase: browser builds use the browser shim for SharePoint HTTP. The web and full-page showcases use neutral scrollbars that appear when content overflows.

## [1.0.1] - 2026-12-03

### Fixed

- Localization: every bundled locale now covers the full 998-key surface of `en.ts`. Previously 44 of the 45 non-English bundles were missing 396 keys (39.4% of all key-instances), which caused controls such as `TextControl`, `ListItemAttachments`, `ListItemComments`, `ColorPicker`, `PhotoAlbum`, `PdfViewer`, `LocationPicker`, `FolderPicker`, `IconPicker`, `TaxonomyPicker`, `DetailsList`, `QRCode`, `Survey`, `ItemPicker`, `HeatMap`, `MermaidDiagram`, `Spotlight`, `RichTextEditorCrop`, and `SPFilePicker` to fall back to English strings. All 45 locales are now complete.
- Localization: added `pt` to the `ADDITIONAL_LABELS` map in `completeComponentStrings.ts`. Portuguese was the only locale missing from the map, so the synthesized `photoAlbum`, `pdfViewer`, `qrCode`, `survey`, `dropzone`, `richTextEditorCrop`, and `spFilePicker` labels fell back to English. All 45 locales are now present.

## [1.0.0] - 2026-12-02

First stable release. The library ships 110 Fluent UI 9 controls, 46 locale
bundles, and a culture-aware `SPFxControlsProvider` that resolves the locale
from the SPFx web part context.

### Added

- `FileTypeIcon`: new Fluent UI 9 control that shows the modern Microsoft 365 file type icon for a file name, path, URL, extension, or item such as a folder, list, or news post. Uses the complete Fluent UI file type icon set (94 icons, 531 extensions) in every Fluent size from 16 to 96 pixels, with dedicated 1.5x artwork at 150% display scaling, forwards every `img` attribute and event, supports a custom `baseUrl` for self-hosting, and exports `getFileTypeIconName`, `getFileTypeIconUrl`, and the `FILE_TYPE_ICONS` catalog. Replaces PnP's `FileTypeIcon`; see the migration table in the control README.
- `FieldCollectionData`: new Fluent UI 2 collection editor with drawer and inline modes, typed text/number/url/date/boolean/select/multi-select/custom fields, required and async validation, search, paging, add/duplicate/delete actions, drag-and-drop row reordering, controlled values, and save/cancel draft semantics.
- `TeamChannelPicker`: new Fluent UI 9 picker for accessible Microsoft Teams channels. Requires a `teamId`, follows Graph channel paging, supports standard/private/shared channel metadata, single or multiple selection, local search/paging, archived-channel filtering, custom loaders and retry/error states.
- `TeamPicker`: new Fluent UI 9 picker for the signed-in user's Microsoft Teams memberships. Supports lazy discovery, client-side search and paging over `/me/joinedTeams`, single or multiple selection, archived-team filtering, custom server-side loaders, error/retry states and an SPFx Graph client.
- `SecurityTrimmedControl`: new Fluent UI 9 permission-aware wrapper for current or remote SharePoint webs, lists, list items and folders. Supports all/any permission matching, provider-context fallback, custom checks, loading/denied/error states, retry and stale-request cancellation.
- `LocationPicker`: new map-backed location picker built on MapLibre and `react-map-gl`. The trigger shows the committed address; opening it reveals an optional search box, a map where the user can click or drag a pin, a coordinate/address readout, and explicit **OK** / **Cancel** actions. Map clicks, pin drags, and search results only update a draft, so **OK** commits and **Cancel** discards. Returns `ILocationPickerValue` with `[longitude, latitude]` coordinates plus a structured `ILocationAddress`. New props: `value`, `defaultValue`, `onChange`, `onDraftChange`, `geocoder`, `label`, `required`, `disabled`, `placeholder`, `mapStyleUrl`, `initialCenter`, `initialZoom`, `selectionZoom`, `mapHeight`, `popoverWidth`, `showCoordinates`, `showAddress`, `allowClear`, `onError`, `renderValue`.
- `createMapTilerGeocoder`: ready made `ILocationGeocoder` backed by the MapTiler geocoding API, supporting forward search and reverse geocoding with optional `country`, `language`, and `limit` filters.
- `locationPickerUtils`: exported helpers `clampLocationCoordinates`, `formatLocationCoordinates`, `isSameLocation`, `createLocationValue`, `normalizeLocationValue`, `getLocationDisplayText`, and `getLocationSecondaryText`.
- `locationPicker` localization namespace with English defaults, completed for every bundled locale.
- `ItemPicker`: tree mode. Declare `children` on any `IItemPickerOption` to render the dropdown as an N-level tree with expand/collapse chevrons and single selection. New props: `tree`, `defaultExpandedValues`, `expandedValues`, `onExpandedChange`, `treeIndentSize`, `selectBranchNodes`, `expandNodeLabel`, `collapseNodeLabel`. ArrowRight/ArrowLeft expand and collapse the focused node, and local search auto-expands matching ancestors.
- `ItemPicker`: lazy tree loading. `IItemPickerOption.hasChildren` renders a chevron before the children are known, and the new `onLoadChildren` / `loadingChildrenValues` props let the host fetch a level on first expand and show a loading row while it runs.
- `FolderPicker`: rebuilt as a picker-only control. The trigger shows the committed selection as tags and opening it reveals the folder tree in a popover with explicit **OK** and **Cancel** actions. Selecting inside the tree only updates a draft; **OK** commits it and **Cancel** discards it. Reopening shows the tree with the committed folders already checked. New props: `selectionMode`, `defaultExpandedValues`, `expandedValues`, `onExpandedChange`, `treeIndentSize`. Children are indented so their label aligns with the parent's label.
- `TreeControl`: new standalone tree control with per-node lazy loading, infinite scroll, and single or multiple selection. New props: `nodes`, `loadChildren`, `pageSize`, `selectionMode`, `selectedValues`, `onSelectionChange`, `expandedValues`, `onExpandedChange`, `indentSize`, `loadMoreMessage`, and the message/label overrides.
- `useTreeControlData`: new hook that owns the per-node paging state used by `TreeControl`.
- `useFolderPickerTree`: new hook that owns the lazily loaded folder hierarchy used by `FolderPicker`.
- `Breadcrumb`: renders every item when the container width is not yet measured instead of collapsing the whole trail into the overflow menu.
- `ItemPicker`: `IItemPickerOption.tagText` renders different text on the selected tag than in the dropdown row.
- `FolderPicker`: the selected tag now shows the full server-relative path (e.g. `/sites/intranet/Shared Documents/Budgets`).
- `TermSetNavigation`: new Fluent UI 2 term-set hierarchy. Reuses `TaxonomyPicker`'s lazy SharePoint term loader and `TreeControl`; supports highlighted navigation rows, controlled/uncontrolled selection, expansion, per-term Fluent action menus, legacy icon-name support, loading/error states, and optional `themeVariant`.
- `TreeControl`: new `selectionIndicator` prop removes checkboxes for navigation scenarios, and `renderNodeActions` composes accessible per-row actions without triggering row selection.

### Changed

- `FolderPicker`: the root level is fetched the first time the picker is opened instead of on mount, and the tree is unmounted while the popover is closed.
- `TreeControl`: externally expanded nodes (`defaultExpandedValues` or controlled `expandedValues`) now load their children.
- `useLogging`: the logger is memoized so the returned callbacks keep a stable identity across renders.
- `ListItemAttachments`: split the 598-line component into focused pieces — `AttachmentsHeader`, `AttachmentsPlaceholder`, `AttachmentsDropOverlay`, `AttachmentList`, `AttachmentTiles`, `AttachmentRow`, `AttachmentTile`, `AttachmentActions`, and `DeleteAttachmentDialog`. Layout now uses `Stack` and text uses `TypographyControl`, so the style sheet only keeps what those components cannot express. Logic moved into `useFileDrop`, `useAttachmentFileActions`, and `listItemAttachmentsUtils`.

### Removed

- `AppDashboard` and `IAppCardContainer`: removed the redundant dashboard implementation. Use `Dashboard` with `IDashboardCard` for charts, lists, KPI cards, and other React content.
- `FolderPicker`: `multiSelect` and `maxSelectedOptions`. The picker is single-select only.
- `FolderPicker`: `tree`, `searchDebounceMs` and `defaultFolder`. The tree is now the only mode, the tree has no search box, and the root is always `rootFolder`.
- `FolderPicker`: folder creation. The control only selects existing folders.

### Fixed

- `ItemPicker`: selected tags no longer override Fluent UI's compact token sizing with a hardcoded `30px` minimum height. All composed pickers, including `TeamPicker` and `TeamChannelPicker`, now retain the standard 32px medium control height.
- `ListItemActivityMessage`: the control rendered nothing because it called the deprecated `getActivitiesByInterval` function endpoint, which returns `404 itemNotFound` on tenants that only expose the activity feed through the `activities` navigation property. It now calls `GET /sites/{siteId}/lists/{listId}/items/{itemId}/activities` and falls back to `getActivitiesByInterval` on `400`/`404`.
- `ListItemActivityMessage`: the action label map was rebuilt on every render, which changed the fetch callback identity and re-issued the Graph request on each render. The map is now memoized.
- `ListItemActivityMessage`: activities without an actor no longer throw, and the control shows a loading spinner, an empty state, or an error state instead of rendering an empty container.
- `ListItemAttachments`: uploading a file returned `400 Bad Request` because the `/add(FileName='…')` operation was appended after the query string, so SharePoint parsed it as part of the `@itemId` value. The operation is now inserted before the `?`, and the same fix applies to `/RecycleObject`.
- `ListItemAttachments`: drag and drop did nothing, and it never worked once the item already had attachments because the drop target only existed in the empty state. The whole body is now a drop target in every state, with a drag-over outline and overlay, and dropped files go through the same validation and upload path as the file picker.
- `ListItemAttachments`: the icon buttons were too small to hit comfortably. They are now `medium` and `circular`.
- `ListItemAttachments`: the tile layout rendered every card full width, stacked vertically, because the container used `Stack` (which forces `display: flex`) with a `display: grid` class that it overrode. The tiles now use the `Grid` control, so they flow into as many 148px columns as the container allows.
- `ListItemAttachments`: image attachments showed a generic file-type glyph in an empty preview box instead of the image itself. Tiles now render the real thumbnail for `png`, `jpg`, `jpeg`, `gif`, `bmp`, `webp`, `svg` and `avif` attachments, and the fallback glyph is centred in the preview area.
- `ListItemAttachments`: the tile hover overlay now uses the Fluent translucent background token, keeping the attachment image visible beneath the action buttons instead of covering it with an opaque surface.
- `LocationPicker`: place/address search started only when Enter was pressed, and the MapTiler request omitted the required `.json` suffix, so normal typing returned no usable results. Search now runs after a 300ms debounce, supports full addresses, cities, regions and countries, shows result and empty states, fits search-result bounds, and persists a useful zoom level.
- `LocationPicker`: the popover and map now match the trigger width by default instead of being constrained to 420px. `popoverWidth` remains available as an explicit override.
- `LocationPicker`: named points of interest were absent from MapTiler searches because `poi` is disabled in the provider's default indexes. The geocoder now searches every standard place/address index plus `poi`, so queries such as `Escola Secundaria de Paredes, Paredes, Porto` return the school instead of only nearby streets and municipalities. POI address metadata is mapped into the structured address.
- `FolderPicker`: the picker never showed any folder on the workbench's root web. The SPFx context reports the web root as `/`, but the picker trimmed that value to an empty string and skipped the REST request entirely. Root sites now call `GetFolderByServerRelativeUrl('/')/Folders`; other paths are encoded segment by segment while preserving `/` separators.
- `FolderPicker`: folder responses now support both modern and verbose SharePoint OData envelopes, so folders are not discarded when the service returns `value`, `d.results`, `@odata.nextLink`, `odata.nextLink`, or `d.__next`. Failed requests now show the real SharePoint status instead of a generic error.
- `FolderPicker`: `useFolderPickerTree` now resolves both the SPFx context and absolute web URL from `SPFxControlsProvider` when they are omitted, so the standalone `TreeControl` composition no longer fails with "The target web URL could not be resolved from the SPFx context."
- `ListItemComments`: the composer now consumes the native textarea `input` event. The controlled Fluent UI field no longer drops keystrokes in the SPFx web part, and the character counter / Post button update immediately.
