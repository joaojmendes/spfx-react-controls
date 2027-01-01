// Core types
export * from "./types";
export * from "./constants";

// SPFx-native context layer (this library's core API)
export * from "./spfx/index";

// Localization (types, defaults, utilities, provider & hooks)
export * from "./localization";

// Export hooks individually to avoid conflicts
export {
  useGraphAPI,
  useLogging,
  useIndexedDBCache,
  usePolling,
  useTimeZoneHelper,
  useBrandCenterFonts,
  useFluentEmoji,
  useAppToast,
  useProgressStrings,
  toasterId,
  useExportData,
} from "./hooks";

// Utilities
export * from "./utils";

// Layout Components
export * from "./components/Card";
export * from "./components/EventBigCard";
export * from "./components/EventCard";
export * from "./components/EventCardCompact";
export * from "./components/EventCardMeta";
export * from "./components/EventFeed";
export * from "./components/EventMiniCard";
export * from "./components/EventMiniList";
export * from "./components/EventDateBadge";
export * from "./components/NewsCard";
export * from "./components/NewsBigCard";
export * from "./components/NewsCardCompact";
export * from "./components/NewsStats";
export * from "./components/Grid";

export * from "./components/Layout";
export * from "./components/Space";

export * from "./components/AspectRatio";
export * from "./components/Center";
export * from "./components/Container";
export * from "./components/Carousel";
export * from "./components/SplitPane";
export * from "./components/Popup";
export * from "./components/Stack";

// UI Components
export * from "./components/RenderLabel";
export * from "./components/RenderSpninner";
export * from "./components/TypographyControl";
export * from "./components/ButtonMenu";
export * from "./components/Breadcrumb";
export * from "./components/Progress";
export * from "./components/Placeholder";
export * from "./components/IconButton";

// Form & Input Components
export * from "./components/CalendarControl";
export * from "./components/CompactCalendar";
export * from "./mentions";
export * from "./components/Spotlight";
export * from "./components/Dropzone";
export * from "./components/RichTextEditor";
export * from "./components/DropDownField";
export * from "./components/InputField";
export * from "./components/SearchControl";
export * from "./components/SelectDay";
export * from "./components/SelectMonth";
export * from "./components/SelectView";
export * from "./components/SelectWeek";
export * from "./components/SelectTime";
export * from "./components/FieldCollectionData";
export * from "./components/FileTypeIcon";

// Picker Components
export { ItemPicker } from "./components/ItemPicker";
export type {
  IItemPickerProps,
  IItemPickerOption,
  IItemPickerPagingInfo,
} from "./components/ItemPicker";
export { SitePicker, useSitePickerData } from "./components/SitePicker";
export type {
  ISitePickerProps,
  ISitePickerOption,
  ISiteSearchPage,
  ISiteSearchPageItem,
  IUseSitePickerDataOptions,
  IUseSitePickerDataReturn,
} from "./components/SitePicker";
export {
  ListPicker,
  useListPickerData,
  LibsOrderBy,
} from "./components/ListPicker";
export type {
  IListPickerProps,
  IListPickerOption,
  IListPickerPage,
  IListPickerPageItem,
  IListPickerQueryOptions,
  IUseListPickerDataOptions,
  IUseListPickerDataReturn,
} from "./components/ListPicker";
export {
  FieldPicker,
  useFieldPickerData,
  FieldsOrderBy,
} from "./components/FieldPicker";
export type {
  IFieldPickerProps,
  IFieldPickerOption,
  IFieldPickerPage,
  IFieldPickerPageItem,
  IFieldPickerField,
  IFieldPickerQueryOptions,
  IUseFieldPickerDataOptions,
  IUseFieldPickerDataReturn,
} from "./components/FieldPicker";
export * from "./components/ContentTypePicker";
export {
  FolderPicker,
  useFolderPickerData,
  useFolderPickerTree,
  FOLDER_PICKER_PAGE_SIZE,
} from "./components/FolderPicker";
export type {
  IFolderPickerProps,
  IFolderPickerOption,
  IFolderPickerPage,
  IFolderPickerPageItem,
  IFolderPickerFolder,
  IFolderPickerPathSegment,
  IFolderPickerQueryOptions,
  IFolderPickerTreeNode,
  IUseFolderPickerDataOptions,
  IUseFolderPickerDataReturn,
  IUseFolderPickerTreeOptions,
  IUseFolderPickerTreeReturn,
} from "./components/FolderPicker";
export {
  TaxonomyPicker,
  useTaxonomyPickerTree,
  loadTermsWithRest,
  TAXONOMY_PICKER_PAGE_SIZE,
} from "./components/TaxonomyPicker";
export type {
  ITaxonomyPickerProps,
  ITaxonomyPickerOption,
  ITaxonomyPickerPage,
  ITaxonomyPickerPageItem,
  ITaxonomyPickerLabel,
  ITaxonomyPickerTerm,
  ITaxonomyPickerTreeNode,
  IUseTaxonomyPickerTreeOptions,
  IUseTaxonomyPickerTreeReturn,
} from "./components/TaxonomyPicker";
export { TermSetNavigation } from "./components/TermSetNavigation";
export type {
  ITermSetNavigationAction,
  ITermSetNavigationActionIconProps,
  ITermSetNavigationProps,
  TermSetNavigationTerm,
} from "./components/TermSetNavigation";
export {
  TeamPicker,
  useTeamPickerData,
  useTeamPickerStyles,
  TEAM_PICKER_PAGE_SIZE,
  JOINED_TEAMS_ENDPOINT,
  getLocalTeamPickerPage,
  loadJoinedTeamsWithGraph,
  mapGraphTeamToPickerItem,
  mergeTeamPickerPages,
  parseJoinedTeamsResponse,
} from "./components/TeamPicker";
export type {
  ITeamPickerOption,
  ITeamPickerPage,
  ITeamPickerPageItem,
  ITeamPickerProps,
  ITeamPickerStyles,
  IUseTeamPickerDataOptions,
  IUseTeamPickerDataReturn,
} from "./components/TeamPicker";
export {
  PeoplePicker,
  usePeoplePickerData,
  usePeoplePickerStyles,
  PEOPLE_PICKER_PAGE_SIZE,
  PEOPLE_PICKER_DISCOVERY_QUERY,
  PEOPLE_PICKER_MAX_TOP,
  buildPeopleSearchRequestBody,
  buildPeopleFilter,
  buildUserPhotoUrl,
  parsePeopleSearchResponse,
  mapGraphUserToPerson,
  mergePeoplePages,
} from "./components/PeoplePicker";
export type {
  IPeoplePickerOption,
  IPeoplePickerProps,
  IPeoplePickerStyles,
  IPeopleSearchPage,
  IPeopleSearchPageItem,
  IGraphPeopleSearchRequestBody,
  IUsePeoplePickerDataOptions,
  IUsePeoplePickerDataReturn,
} from "./components/PeoplePicker";
export {
  TeamChannelPicker,
  useTeamChannelPickerData,
  useTeamChannelPickerStyles,
  TEAM_CHANNEL_PICKER_PAGE_SIZE,
  buildTeamChannelsEndpoint,
  getLocalTeamChannelPickerPage,
  loadTeamChannelsWithGraph,
  mapGraphChannelToPickerItem,
  mergeTeamChannelPickerPages,
  parseTeamChannelsResponse,
} from "./components/TeamChannelPicker";
export type {
  ITeamChannelPickerOption,
  ITeamChannelPickerPage,
  ITeamChannelPickerPageItem,
  ITeamChannelPickerProps,
  ITeamChannelPickerStyles,
  IUseTeamChannelPickerDataOptions,
  IUseTeamChannelPickerDataReturn,
} from "./components/TeamChannelPicker";
export {
  PermissionLevel,
  SecurityTrimmedControl,
  buildSecurityTrimmedPermissionUrl,
  checkSecurityTrimmedPermissions,
  getSecurityTrimmedRequestKey,
  useSecurityTrimmedControl,
  useSecurityTrimmedControlStyles,
} from "./components/SecurityTrimmedControl";
export type {
  ISecurityTrimmedControlProps,
  ISecurityTrimmedPermissionCheckOptions,
  ISecurityTrimmedControlStyles,
  IUseSecurityTrimmedControlOptions,
  IUseSecurityTrimmedControlReturn,
  SecurityTrimmedPermissionChecker,
  SecurityTrimmedPermission,
  SecurityTrimmedPermissionMatchMode,
} from "./components/SecurityTrimmedControl";
export {
  TreeControl,
  useTreeControlData,
  useTreeControlStyles,
} from "./components/TreeControl";
export type {
  ITreeControlNode,
  ITreeControlProps,
  ITreeControlChildrenPage,
  ITreeControlNodeActionsContext,
  TreeControlSelectionIndicator,
  TreeControlSelectionMode,
} from "./components/TreeControl";
export * from "./components/ColorPicker";
export * from "./components/EmojiPicker";
export * from "./components/IconPicker";
export * from "./components/SPFilePicker";

// Data Components

export * from "./components/DetailsList";
export * from "./components/CloudDrive";
export * from "./components/MyLicenses";
export * from "./components/RecentlyUsedInsights";
export * from "./components/RecentlySharedInsights";
export * from "./components/TrendingInsights";
export * from "./components/Email";
export * from "./components/Task";
export * from "./components/MyTeam";
export * from "./components/Teams";
export * from "./components/UserGroups";

// Dialog & Drawer Components
export * from "./components/RenderDialog";
export * from "./components/RenderDrawer";
export * from "./components/RenderHeader";
export * from "./components/ShareDialog";
export * from "./components/ShowError";
export * from "./components/ShowMessage";

// Menu & Navigation Components
export * from "./components/CustomControlBar";
export { GenericOverFlowMenu } from "./components/GenericOverFlowMenu";
export * from "./components/MegaMenu";
export * from "./components/SiteMegaMenu";
export * from "./components/Navigation";
export * from "./components/Apps";

// Media Components
export * from "./components/BackgroundVideo";
export * from "./components/VideoPlayer";
export * from "./components/WorldMap";
export * from "./components/LocationPicker";

// Adaptive Cards (re-export specific items to avoid conflicts)
export { AdaptiveCardHost } from "./components/AdaptiveCardHost";
export { type IAdaptiveCardHostProps } from "./components/AdaptiveCardHost";
export { AdaptiveCardHostThemeType } from "./components/AdaptiveCardHost";
export * from "./components/RenderAdaptiveCard";

// Content Rendering Components
export * from "./components/ActivityItem";
export * from "./components/ContentRenderer";
export * from "./components/MarkdownRenderer";
export * from "./components/MermaidDiagram";
export * from "./components/Blockquote";
export * from "./components/Marquee";
export * from "./components/Spoiler";
export * from "./components/Accordion";
export * from "./components/BackgroundImage";
export * from "./components/Timeline";
export * from "./components/Stepper";
export * from "./components/InlineSVG";
export * from "./components/OTPField";

// User Components (Note: These may require context configuration)
export * from "./components/LivePersona";
export * from "./components/ListToolbar";
export * from "./components/UserCard";
export * from "./components/OrganizationChart";
// CompanyDirectory re-exports only the control-specific public API: its
// `appGlobalStateAtom` and host-state type intentionally collide with the
// OrganizationChart ones, so they are re-exported under aliases.
export {
  CompanyDirectoryControl,
  appGlobalStateAtom as companyDirectoryStateAtom,
} from "./components/CompanyDirectory";
export type {
  ICompanyDirectoryProps,
  IAppGlobalState as ICompanyDirectoryHostState,
} from "./components/CompanyDirectory";
export * from "./components/StackedUsers";
export * from "./components/ListItemActivityMessage";
export * from "./components/ListItemAttachments";
export * from "./components/ListItemComments";
export * from "./components/UserProfile";

// Dashboard Components
export * from "./components/Dashboard";

// KPI Components
export * from "./components/KPIControl";

// Skeleton Loader
export * from "./components/Skeleton";

// Public model contracts (I-prefixed interfaces / T-prefixed type aliases).
// Previously only IEventItem/INewsItem were exported and the models barrel
// re-exported IPerson twice; the barrel now owns all model exports exactly once.
export * from "./models";

// People data contracts + pure Microsoft Graph utilities (organization
// chart / company directory architecture phase). Exported by name so the
// package root stays free of ambiguous re-exports: GraphPersonMapper's
// `mapGraphUserToPerson` intentionally stays internal because the public
// `mapGraphUserToPerson` (PeoplePicker) is the published PeoplePicker
// helper with a different (picker-item) contract.
export { resolvePeopleDataMode } from "./utils/peopleDataMode";
export {
  createPeopleServiceError,
  isPeopleServiceError,
} from "./utils/peopleErrors";
export { isGraphNotFound, toPeopleServiceError } from "./utils/graphErrors";
export {
  GRAPH_USER_ODATA_TYPE,
  GRAPH_ORG_CONTACT_ODATA_TYPE,
  isGraphOrgContactPayload,
  mapGraphDirectoryObjectToPerson,
} from "./utils/GraphPersonMapper";
export {
  EVENTUAL_CONSISTENCY_HEADERS,
  GRAPH_SEARCH_HEADERS,
  MAX_GRAPH_PAGE_SIZE,
  GRAPH_SORTABLE_USER_PROPERTIES,
  DEFAULT_GRAPH_SEARCH_TOP,
  toGraphUserEndpoint,
  buildGraphUserProfilePath,
  buildGraphManagerPath,
  buildGraphManagerProbePath,
  buildGraphUserKeyPath,
  buildGraphManagerChainPath,
  buildGraphDirectReportsPath,
  buildGraphDirectoryPeoplePath,
  buildGraphSearchPath,
  mapGraphCollectionToPeoplePage,
  extractTopDownManagerChain,
  buildGraphOrderBy,
  buildGraphSearchExpression,
  escapeGraphSearchLiteral,
  clampGraphSearchTop,
  clampGraphPageSize,
} from "./utils/graphPeople";
export {
  GRAPH_FILTER_STARTS_WITH_PROPERTIES,
  GRAPH_FILTER_ENDS_WITH_PROPERTIES,
  GRAPH_FILTER_EXACT_PROPERTIES,
  GRAPH_FILTER_UNSUPPORTED_PROPERTIES,
  GRAPH_FILTER_MAX_CLAUSE_COUNT,
  buildGraphPeopleFilter,
} from "./utils/graphUserFilter";
export { buildPersonSearchFilter } from "./utils/personSearchFilter";
export {
  getPersonFields,
  toCollectionSafeFields,
  SORTABLE_PERSON_PROPERTIES,
  PERSON_COLLECTION_FIELDS,
  PERSON_EXTENDED_FIELDS,
  PERSON_BASE_FIELDS,
  PERSON_DETAIL_FIELDS,
  PERSON_PROJECTION_EXTENDED,
} from "./utils/personFields";
export { toTrustedGraphPath, toUserKey } from "./utils/graphNextLink";

// Export the FluentUIProvider for theme management
export { FluentUIProvider } from "./components/FluentUIProvider";
export type { IFluentUIProviderProps } from "./components/FluentUIProvider";

// Hero Component
export * from "./components/Hero";

// NewsFeed Component
export * from "./components/NewsFeed";

// NewsTrendingFeed Component
export * from "./components/NewsTrendingFeed";

// ChoiceGroup Component
export * from "./components/ChoiceGroup";
export * from "./components/Poll";

// Anniversaries Component
export * from "./components/Aniversaries";
export * from "./components/CustomTooltip";

// PDF rendering and Fluent UI viewer
export * from "./components/PdfViewer";

// SharePoint-style Text control
export * from "./components/TextControl";
// Rich text content composed over a background image (TextControl contract)
export * from "./components/ImageTextOverlay";
// Ordered, serializable group of call-to-action buttons and links
export * from "./components/CallToActionGroup";
export * from "./components/PhotoAlbum";
export * from "./components/QRCode";
export * from "./components/HeatMap";
