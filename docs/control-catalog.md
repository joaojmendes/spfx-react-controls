# Control catalog

Every control and hook exported by `@spteck/spfx-react-controls`, grouped by
category. Each entry links to the control's own `README.md` with features,
usage examples, requirements, and a full props table.

All controls are imported from the package root:

```tsx
import { FolderPicker, QRCode, UserCard } from '@spteck/spfx-react-controls';
```

Most also have a focused entry point, for example
`@spteck/spfx-react-controls/folder-picker`.

> **SPFx context.** Controls that read SharePoint or Microsoft Graph data need
> `SPFxControlsProvider` (or an explicit `context` prop). See
> [Getting started](./getting-started.md).

## Layout and structure

| Control | Description |
| --- | --- |
| [`Stack`](../packages/spfx-react-controls/src/components/stack/README.md) | Flexbox stack layout with token-based spacing and full flex control. |
| [`Grid`](../packages/spfx-react-controls/src/components/Grid/README.md) | Responsive CSS Grid for card dashboards, people directories, and photo grids. |
| [`Layout`](../packages/spfx-react-controls/src/components/Layout/README.md) | Named-area CSS Grid layout with `LayoutItem` placement. |
| [`Container`](../packages/spfx-react-controls/src/components/Container/README.md) | Responsive flexbox container with alignment and max-width. |
| [`Center`](../packages/spfx-react-controls/src/components/Center/README.md) | Centers children horizontally and vertically. |
| [`Space`](../packages/spfx-react-controls/src/components/Space/README.md) | Renders a block of whitespace. |
| [`AspectRatio`](../packages/spfx-react-controls/src/components/AspectRatio/README.md) | Constrains children to a fixed aspect ratio. |
| [`SplitPane`](../packages/spfx-react-controls/src/components/SplitPane/README.md) | Two panes with a draggable divider. |
| [`Popup`](../packages/spfx-react-controls/src/components/Popup/README.md) | Floating popup anchored to a screen coordinate. |

## Typography and content

| Control | Description |
| --- | --- |
| [`TypographyControl`](../packages/spfx-react-controls/src/components/typographyControl/README.md) | Text with Fluent tokens for size, weight, color, and truncation. |
| [`RenderLabel`](../packages/spfx-react-controls/src/components/RenderLabel/README.md) | Form field label with icon and required indicator. |
| [`Blockquote`](../packages/spfx-react-controls/src/components/Blockquote/README.md) | Semantic blockquote with accent border and citation. |
| [`MarkdownRenderer`](../packages/spfx-react-controls/src/components/MarkdownRenderer/README.md) | Renders Markdown as styled HTML. |
| [`ContentRenderer`](../packages/spfx-react-controls/src/components/ContentRenderer/README.md) | Auto-detects Markdown, HTML, Adaptive Card JSON, or plain text. |
| [`MermaidDiagram`](../packages/spfx-react-controls/src/components/MermaidDiagram/README.md) | Renders Mermaid diagrams. |
| [`InlineSVG`](../packages/spfx-react-controls/src/components/InlineSVG/README.md) | Inlines SVG so it can be styled with CSS. |
| [`Marquee`](../packages/spfx-react-controls/src/components/Marquee/README.md) | Continuously scrolls children in a seamless loop. |
| [`Spoiler`](../packages/spfx-react-controls/src/components/Spoiler/README.md) | Clips long content with a show more/less link. |
| [`Accordion`](../packages/spfx-react-controls/src/components/Accordion/README.md) | Accessible Fluent UI accordion. |
| [`Timeline`](../packages/spfx-react-controls/src/components/Timeline/README.md) | Vertical timeline of items. |
| [`Stepper`](../packages/spfx-react-controls/src/components/Stepper/README.md) | Step indicator for multi-step flows. |
| [`TextControl`](../packages/spfx-react-controls/src/components/TextControl/README.md) | Rich text editor modeled on the SharePoint Text web part. |

## Buttons, menus, and navigation

| Control | Description |
| --- | --- |
| [`IconButton`](../packages/spfx-react-controls/src/components/iconButton/README.md) | Borderless icon-only button with hover state. |
| [`ButtonMenu`](../packages/spfx-react-controls/src/components/buttonMenu/README.md) | Button that opens a dropdown of actions or selections. |
| [`Breadcrumb`](../packages/spfx-react-controls/src/components/breadcrumb/README.md) | Breadcrumb with overflow menu. |
| [`Navigation`](../packages/spfx-react-controls/src/components/Navigation/README.md) | Data-driven side navigation on the Fluent `NavDrawer`. |
| [`MegaMenu`](../packages/spfx-react-controls/src/components/MegaMenu/README.md) | Responsive, composable mega menu. |
| [`CustomControlBar`](../packages/spfx-react-controls/src/components/customControlBar/README.md) | Overflow-aware toolbar. |
| [`GenericOverFlowMenu`](../packages/spfx-react-controls/src/components/genericOverFlowMenu/README.md) | "+N items" overflow menu for Fluent `Overflow`. |
| [`ListToolbar`](../packages/spfx-react-controls/src/components/ListToolbar/README.md) | Command bar for lists and data grids. |
| [`Spotlight`](../packages/spfx-react-controls/src/components/Spotlight/README.md) | Command palette with keyboard navigation. |
| [`Apps`](../packages/spfx-react-controls/src/components/Apps/README.md) | App launcher with editable tiles and list rows. |

## Forms and inputs

| Control | Description |
| --- | --- |
| [`InputField`](../packages/spfx-react-controls/src/components/inputField/README.md) | Text input with label, hint, and validation. |
| [`DropDownField`](../packages/spfx-react-controls/src/components/dropDownField/README.md) | Single-select dropdown with label and hint. |
| [`ChoiceGroup`](../packages/spfx-react-controls/src/components/ChoiceGroup/README.md) | Single-choice selector rendered as tiles. |
| [`SearchControl`](../packages/spfx-react-controls/src/components/searchControl/README.md) | Rounded search box. |
| [`OTPField`](../packages/spfx-react-controls/src/components/OTPField/README.md) | One-time password input with per-slot boxes. |
| [`FieldCollectionData`](../packages/spfx-react-controls/src/components/FieldCollectionData/README.md) | Schema-driven collection editor. |
| [`Mensions`](../packages/spfx-react-controls/src/components/mensions/README.md) | Mention autocomplete for inputs and textareas. |
| [`RichTextEditor`](../packages/spfx-react-controls/src/components/RichTextEditor/README.md) | Composable Tiptap rich text editor. |
| [`Dropzone`](../packages/spfx-react-controls/src/components/Dropzone/README.md) | Drag-and-drop file area. |
| [`ColorPicker`](../packages/spfx-react-controls/src/components/ColorPicker/README.md) | Fluent UI 9 color pickers. |
| [`EmojiPicker`](../packages/spfx-react-controls/src/components/EmojiPicker/README.md) | Popover emoji picker with category tabs. |
| [`IconPicker`](../packages/spfx-react-controls/src/components/IconPicker/README.md) | Popover icon picker with search. |

## Date and time

| Control | Description |
| --- | --- |
| [`CalendarControl`](../packages/spfx-react-controls/src/components/calendarControl/README.md) | Full calendar with month, week, and day views. |
| [`CompactCalendar`](../packages/spfx-react-controls/src/components/CompactCalendar/README.md) | Small month calendar with event dots. |
| [`SelectDay`](../packages/spfx-react-controls/src/components/selectDay/README.md) | Menu button that opens a date picker. |
| [`SelectMonth`](../packages/spfx-react-controls/src/components/selectMonth/README.md) | Menu button that opens a month picker. |
| [`SelectWeek`](../packages/spfx-react-controls/src/components/selectWeek/README.md) | Menu button that selects a whole week. |
| [`SelectTime`](../packages/spfx-react-controls/src/components/SelectTime/README.md) | Menu button that opens a time list. |
| [`SelectView`](../packages/spfx-react-controls/src/components/selectView/README.md) | Menu button for switching views. |

## SharePoint pickers

| Control | Description |
| --- | --- |
| [`SitePicker`](../packages/spfx-react-controls/src/components/SitePicker/README.md) | Site picker backed by Graph Search. |
| [`ListPicker`](../packages/spfx-react-controls/src/components/ListPicker/README.md) | List and document library picker. |
| [`FieldPicker`](../packages/spfx-react-controls/src/components/FieldPicker/README.md) | Field (column) picker. |
| [`ContentTypePicker`](../packages/spfx-react-controls/src/components/ContentTypePicker/README.md) | Site, list, and library content type picker. |
| [`FolderPicker`](../packages/spfx-react-controls/src/components/FolderPicker/README.md) | Folder picker with lazy loading and pagination. |
| [`TaxonomyPicker`](../packages/spfx-react-controls/src/components/TaxonomyPicker/README.md) | Managed metadata term picker. |
| [`TermSetNavigation`](../packages/spfx-react-controls/src/components/TermSetNavigation/README.md) | Term-set navigation tree. |
| [`ItemPicker`](../packages/spfx-react-controls/src/components/ItemPicker/README.md) | Generic tag picker. |
| [`SPFilePicker`](../packages/spfx-react-controls/src/components/SPFilePicker/README.md) | Microsoft-hosted SharePoint and OneDrive file picker. |
| [`TreeControl`](../packages/spfx-react-controls/src/components/TreeControl/README.md) | Data-source-agnostic tree with lazy loading. |
| [`SecurityTrimmedControl`](../packages/spfx-react-controls/src/components/SecurityTrimmedControl/README.md) | Reveals content only when the user has permission. |

## Microsoft Teams and Graph

| Control | Description |
| --- | --- |
| [`TeamPicker`](../packages/spfx-react-controls/src/components/TeamPicker/README.md) | Picker for Teams teams the user can access. |
| [`TeamChannelPicker`](../packages/spfx-react-controls/src/components/TeamChannelPicker/README.md) | Picker for channels in a Teams team. |
| [`PeoplePicker`](../packages/spfx-react-controls/src/components/PeoplePicker/README.md) | People picker backed by the Microsoft Graph user directory. |
| [`UserCard`](../packages/spfx-react-controls/src/components/userCard/README.md) | Provider-free Graph user profile card. |
| [`UserProfile`](../packages/spfx-react-controls/src/components/UserProfile/README.md) | User profile form in collapsible sections. |
| [`LivePersona`](../packages/spfx-react-controls/src/components/LivePersona/README.md) | Persona with live presence hover card. |
| [`StackedUsers`](../packages/spfx-react-controls/src/components/StackedUsers/README.md) | Overlapping avatar stack with overflow count. |
| [`MyTeam`](../packages/spfx-react-controls/src/components/myTeam/README.md) | Org-chart view of the user's team. |
| [`MyLicenses`](../packages/spfx-react-controls/src/components/myLicenses/README.md) | Sortable grid of software licenses. |
| [`UserGroups`](../packages/spfx-react-controls/src/components/userGroups/README.md) | Sortable grid of group memberships. |
| [`Teams`](../packages/spfx-react-controls/src/components/teams/README.md) | Sortable grid of Teams memberships. |
| [`Aniversaries`](../packages/spfx-react-controls/src/components/Aniversaries/README.md) | Upcoming employee work anniversaries. |
| [`CloudDrive`](../packages/spfx-react-controls/src/components/cloudDrive/README.md) | Cloud drive summary with storage chart. |
| [`RecentlyUsedInsights`](../packages/spfx-react-controls/src/components/recentlyUsedInsights/README.md) | Virtualized list of recently used items. |
| [`RecentlySharedInsights`](../packages/spfx-react-controls/src/components/recentlySharedInsights/README.md) | Virtualized list of recently shared items. |
| [`TrendingInsights`](../packages/spfx-react-controls/src/components/trendingInsights/README.md) | Virtualized list of trending items. |

## Data and lists

| Control | Description |
| --- | --- |
| [`DetailsList`](../packages/spfx-react-controls/src/components/DetailsList/README.md) | Typed data grid with resizable columns and selection. |
| [`KPIControl`](../packages/spfx-react-controls/src/components/KPIControl/README.md) | KPI cards with value, goal, and progress. |
| [`Dashboard`](../packages/spfx-react-controls/src/components/dashboard/README.md) | Dashboard layout with KPI and content regions. |
| [`HeatMap`](../packages/spfx-react-controls/src/components/HeatMap/README.md) | Calendar heat map of daily activity. |
| [`GanttChart`](../packages/spfx-react-controls/src/components/GanttChart/README.md) | Gantt chart built on `@svar-ui/react-gantt`. |
| [`Poll`](../packages/spfx-react-controls/src/components/Poll/README.md) | Single-question poll card. |
| [`ListItemAttachments`](../packages/spfx-react-controls/src/components/ListItemAttachments/README.md) | List, upload, and remove list item attachments. |
| [`ListItemComments`](../packages/spfx-react-controls/src/components/ListItemComments/README.md) | Read, post, like, and delete list item comments. |
| [`ListItemActivityMessage`](../packages/spfx-react-controls/src/components/ListItemActivityMessage/README.md) | Recent activity feed of a list item from Graph. |
| [`ActivityItem`](../packages/spfx-react-controls/src/components/ActivityItem/README.md) | Event row with actor, icon, comments, and timestamp. |

## Cards and feeds

| Control | Description |
| --- | --- |
| [`Card`](../packages/spfx-react-controls/src/components/Card/README.md) | Fluent UI 9 card with header, image, body, and footer. |
| [`Carousel`](../packages/spfx-react-controls/src/components/Carousel/README.md) | Horizontally scrollable carousel. |
| [`Hero`](../packages/spfx-react-controls/src/components/Hero/README.md) | Hero banner with images, video, and call to action. |
| [`PhotoAlbum`](../packages/spfx-react-controls/src/components/PhotoAlbum/README.md) | Responsive photo gallery with lightbox. |
| [`EventCard`](../packages/spfx-react-controls/src/components/EventCard/README.md) | Vertical event card. |
| [`EventBigCard`](../packages/spfx-react-controls/src/components/EventBigCard/README.md) | Large horizontal event card. |
| [`EventCardCompact`](../packages/spfx-react-controls/src/components/EventCardCompact/README.md) | Compact horizontal event card. |
| [`EventCardMeta`](../packages/spfx-react-controls/src/components/EventCardMeta/README.md) | Date, location, and organizer meta block. |
| [`EventDateBadge`](../packages/spfx-react-controls/src/components/EventDateBadge/README.md) | Calendar-style date block. |
| [`EventMiniCard`](../packages/spfx-react-controls/src/components/EventMiniCard/README.md) | Single-line event row. |
| [`EventMiniList`](../packages/spfx-react-controls/src/components/EventMiniList/README.md) | Compact vertical list of event rows. |
| [`EventFeed`](../packages/spfx-react-controls/src/components/EventFeed/README.md) | Multi-layout event feed. |
| [`NewsCard`](../packages/spfx-react-controls/src/components/NewsCard/README.md) | Vertical news card. |
| [`NewsBigCard`](../packages/spfx-react-controls/src/components/NewsBigCard/README.md) | Large featured news card. |
| [`NewsCardCompact`](../packages/spfx-react-controls/src/components/NewsCardCompact/README.md) | Horizontal news card. |
| [`NewsStats`](../packages/spfx-react-controls/src/components/NewsStats/README.md) | Engagement stats row. |
| [`NewsFeed`](../packages/spfx-react-controls/src/components/NewsFeed/README.md) | News collection in several layouts. |
| [`NewsTrendingFeed`](../packages/spfx-react-controls/src/components/NewsTrendingFeed/README.md) | Trending news widget. |
| [`EmailCard`](../packages/spfx-react-controls/src/components/email/README.md) | Compact email message card. |
| [`TaskCard`](../packages/spfx-react-controls/src/components/task/README.md) | Task card with completion toggle and metadata. |

## Media

| Control | Description |
| --- | --- |
| [`BackgroundImage`](../packages/spfx-react-controls/src/components/BackgroundImage/README.md) | Cover image with layered content. |
| [`BackgroundVideo`](../packages/spfx-react-controls/src/components/BackgroundVideo/README.md) | Muted autoplay cover video. |
| [`VideoPlayer`](../packages/spfx-react-controls/src/components/videoPlayer/README.md) | Multi-source video player. |
| [`PdfViewer`](../packages/spfx-react-controls/src/components/PdfViewer/README.md) | PDF viewer built on react-pdf. |
| [`WorldMap`](../packages/spfx-react-controls/src/components/worldMap/README.md) | Interactive world map with country markers. |
| [`LocationPicker`](../packages/spfx-react-controls/src/components/LocationPicker/README.md) | Map-backed location picker. |
| [`QRCode`](../packages/spfx-react-controls/src/components/QRCode/README.md) | QR code with copy and download actions. |
| [`FileTypeIcon`](../packages/spfx-react-controls/src/components/FileTypeIcon/README.md) | Modern Microsoft 365 file type icon. |

## Dialogs and feedback

| Control | Description |
| --- | --- |
| [`RenderDialog`](../packages/spfx-react-controls/src/components/renderDialog/README.md) | Fluent UI 9 modal dialog. |
| [`RenderDrawer`](../packages/spfx-react-controls/src/components/renderDrawer/README.md) | Side-panel drawer. |
| [`RenderHeader`](../packages/spfx-react-controls/src/components/renderHeader/README.md) | Header for dialogs, drawers, and panels. |
| [`ShareDialog`](../packages/spfx-react-controls/src/components/shareDialog/README.md) | SharePoint sharing dialog. |
| [`ShowError`](../packages/spfx-react-controls/src/components/showError/README.md) | Centered error card. |
| [`ShowMessage`](../packages/spfx-react-controls/src/components/showMessage/README.md) | Inline info, success, or error message. |
| [`Placeholder`](../packages/spfx-react-controls/src/components/Placeholder/README.md) | Modern Fluent UI 9 empty state for web parts that still need configuration, with PnP-compatible props, variants, sizes, badges and footer slots. |
| [`RenderSpinner`](../packages/spfx-react-controls/src/components/RenderSpninner/README.md) | Centered loading spinner. |
| [`Progress`](../packages/spfx-react-controls/src/components/Progress/README.md) | Progress of multiple sequentially executed actions. |
| [`Skeleton`](../packages/spfx-react-controls/src/components/Skeleton/README.md) | Animated placeholder blocks. |
| [`CustomTooltip`](../packages/spfx-react-controls/src/components/CustomTooltip/README.md) | Portal-safe Fluent UI tooltip. |

## Adaptive Cards

| Control | Description |
| --- | --- |
| [`AdaptiveCardHost`](../packages/spfx-react-controls/src/components/adaptiveCardHost/README.md) | Renders Adaptive Cards with Fluent UI 9 styling. |
| [`RenderAdaptiveCard`](../packages/spfx-react-controls/src/components/renderAdaptiveCard/README.md) | Renders an Adaptive Card template bound to data. |

## Providers

| Control | Description |
| --- | --- |
| [`SPFxControlsProvider`](../packages/spfx-react-controls/src/spfx/README.md) | Root provider: SPFx context and theme. |
| [`FluentUIProvider`](../packages/spfx-react-controls/src/components/fluentUIProvider/README.md) | Fluent UI 9 provider wrapper for non-SPFx hosts. |
| [`LocalizationProvider`](../packages/spfx-react-controls/src/localization/LocalizationProvider.tsx) | Locale and string overrides. |

## Hooks

| Hook | Description |
| --- | --- |
| `useSPFxContext` | Returns the SPFx `BaseComponentContext`. |
| `useSPFxTheme` | Returns the resolved theme, `isDarkTheme`, and `isTeamsContext`. |
| `useGraphAPI` | Microsoft Graph client helper. |
| `useLogging` | Structured logging. |
| `useIndexedDBCache` | Browser IndexedDB cache. |
| `usePolling` | Interval polling with cleanup. |
| `useTimeZoneHelper` | Time zone conversion helpers. |
| `useBrandCenterFonts` | Brand center font loading. |
| `useFluentEmoji` | Fluent emoji lookup. |
| `useAppToast` | Fluent UI toast notifications. |
| `useExportData` | Export data to CSV/JSON. |
| `useLocalization` / `useStrings` / `useComponentStrings` | Localization access. |

See the [hooks showcase](../packages/spfx-react-controls-web/src/showcase/pages/HooksShowcase.tsx)
for runnable examples.
