import type { ICompanyDirectoryStrings } from '../models/ICompanyDirectoryStrings';
import type { IOrganizationChartStrings } from '../models/IOrganizationChartStrings';
import type { ISiteMegaMenuStrings } from '../models/ISiteMegaMenuStrings';
import type { IM365ServiceHealthStrings } from '../models/IM365ServiceHealthStrings';
import type { IThemeManagerStrings } from './IThemeManagerStrings';
import {
  IStrings as ICalendarStrings,
  ICalendarControlStrings,
  ISelectCalendarViewStrings,
  IEventPopoverCardStrings,
  IEventDetailsPopoverStrings,
  IDayViewStrings,
  IToolbarStrings,
  IWeekViewStrings,
  ICalendarMonthStrings,
  ISelectWeekStrings,
} from '../components/CalendarControl/models/IStrings';

//  KPI Strings 

/**
 * Strings used by the KPICard and KPICardCompact components
 */
export interface IKpiStrings {
  /** Fallback when KPI has no description */
  noDescription: string;
  /** Default title when KPI title is empty */
  defaultTitle: string;
  /** Label for lower-is-better metric type */
  lowerIsBetter: string;
  /** Label for higher-is-better metric type */
  higherIsBetter: string;
  /** Tooltip when KPI is within goal threshold */
  withinGoalThreshold: string;
  /** Tooltip when KPI exceeds goal threshold */
  exceedsGoalThreshold: string;
  /** "Goal" label next to the target number */
  goal: string;
  /** "Progress to goal" label */
  progressGoal: string;
  /** "Max allowed threshold" tooltip */
  maxAllowedThreshold: string;
  /** "Total items in scope" tooltip */
  totalItemsInScope: string;
  /** "Total Items" footer label */
  totalItems: string;
  /** "Current value as %" tooltip */
  currentValueAsPercent: string;
  /** "% of Total" footer label */
  percentOfTotal: string;
  /** "On Track" badge text */
  onTrack: string;
  /** "Exceeds Goal" badge text */
  exceedGoal: string;
}

//  No KPIs Card Strings  

/**
 * Strings used by the NoKpisCard component
 */
export interface INoKpisStrings {
  /** Title when no KPIs are configured */
  title: string;
  /** Subtitle/description text */
  subtitle: string;
  /** Highlighted text within subtitle */
  highlightText: string;
  /** Button label to configure KPIs */
  configureButton: string;
}

//  Mentions / Chat Strings 

/**
 * Strings used by the Mensions (mentions) components
 */
export interface IMensionsStrings {
  /** Placeholder for the mentions input */
  placeholder: string;
  /** "No results" message when searching mentions */
  noResults: string;
  /** Label for the send button */
  send: string;
  /** aria-label for user suggestion list */
  userSuggestions: string;
}

//  Mentions Example Strings

export interface IMensionsExampleStrings {
  inputWithMentions: string;
  inputPlaceholder: string;
  textareaWithMentions: string;
  textareaPlaceholder: string;
  mentionUser: string;
  selectUserOrTag: string;
}

//  Share Dialog Strings ──────────────────────────────────────

/**
 * Strings used by the ShareDialog component
 */
export interface IShareDialogStrings {
  /** Dialog title */
  title: string;
  /** "Copy link" button */
  copyLink: string;
  /** "Link copied" confirmation */
  linkCopied: string;
  /** "Share" button */
  share: string;
  /** "Cancel" button */
  cancel: string;
}

//  Common / Shared Strings 

/**
 * Common strings shared across multiple components
 */
export interface ICommonStrings {
  /** Generic "Loading..." */
  loading: string;
  /** Generic "Loading more..." */
  loadingMore: string;
  /** Generic "Error" */
  error: string;
  /** Generic "No data" */
  noData: string;
  /** Generic "Close" */
  close: string;
  /** Generic "Retry" */
  retry: string;
  /** Generic "Save" */
  save: string;
  /** Generic "Cancel" */
  cancel: string;
  /** Generic "OK" */
  ok: string;
  /** Generic "Search..." placeholder */
  searchPlaceholder: string;
  /** Generic drag handle tooltip */
  dragToReorder: string;
  /** Generic drag handle aria-label */
  dragHandle: string;
  /** Generic resize-pane aria-label */
  resizePane: string;
  /** Generic loading content aria-label */
  loadingContent: string;
  /** Generic "more items" suffix */
  moreItems: string;
  /** Generic "more actions" suffix */
  moreActions: string;
  /** Generic carousel region label */
  carousel: string;
  /** Generic calendar label */
  calendar: string;
  /** Previous carousel slide button label */
  previousSlide: string;
  /** Next carousel slide button label */
  nextSlide: string;
  /** Carousel slide aria-label template, with {0}=current and {1}=total */
  slideOf: string;
  /** Generic toolbar aria-label */
  toolbar: string;
  /** Generic control bar aria-label */
  controlBar: string;
  /** Generic "more options" suffix */
  moreOptions: string;
  /** Generic "items" suffix */
  items: string;
  /** Generic adaptive card region label */
  adaptiveCard: string;
  /** Generic unknown adaptive card action label */
  unknownAction: string;
  /** Generic content type debug label */
  type: string;
  /** Generic confidence debug label */
  confidence: string;
  /** Adaptive card error log prefix */
  adaptiveCardError: string;
  /** Generic video player region label */
  videoPlayer: string;
  /** Generic background video title */
  backgroundVideo: string;
  /** Generic hero region label */
  hero: string;
  /** Generic progress steps aria-label */
  progressSteps: string;
  /** Generic image resize handle title */
  dragToResize: string;
  /** Generic more-users aria-label template, with {0}=count */
  showMoreUsers: string;
  /** Fallback label for icon-only buttons */
  iconButton?: string;
  /** Fallback label for OTP inputs */
  oneTimePassword?: string;
  /** Stepper step aria-label template, with {0}=step number and {1}=label */
  step?: string;
}

//  User Card / Presence Strings  

/**
 * Strings used by the UserCard component for presence status display
 */
export interface IUserCardStrings {
  /** "Available" status text */
  available: string;
  /** "Available, idle" status text */
  availableIdle: string;
  /** "Away" status text */
  away: string;
  /** "Busy" status text */
  busy: string;
  /** "Busy, idle" status text */
  busyIdle: string;
  /** "Do not disturb" status text */
  doNotDisturb: string;
  /** "Be right back" status text */
  beRightBack: string;
  /** "Appear offline" status text */
  appearOffline: string;
  /** "Unknown" status text */
  unknown: string;
  /** "Out of office" status text */
  outOfOffice: string;
  /** "Offline" status text */
  offline: string;
  /** Fallback alt text for user avatar */
  userAvatar: string;
  /** Fallback for unknown user name */
  unknownUser: string;
}

/**
 * Strings used by the Dashboard component.
 */
export interface IDashboardStrings {
  /** "No dashboards available" empty state. */
  noDashboardsAvailable: string;
  /** "Click to set span" helper text */
  clickToSetSpan: string;
  /** "Configure" tooltip */
  configure: string;
  /** Span selector label */
  span: string;
  /** aria-label template for span cells with {0}=columns and {1}=rows */
  setSpanTo: string;
}

//  AI Assistant Strings  

/**
 * Strings used by the AI Assistant components
 */
export interface IAIAssistantStrings {
  /** Error message when processing fails */
  processingError: string;
  /** "No users found" in mention suggestions */
  noUsersFound: string;
  /** Default placeholder for chat input */
  typeAMessage: string;
  /** Initial assistant greeting */
  welcomeMessage: string;
  /** Sender label for assistant messages */
  assistantSenderName: string;
  /** Sender label for user messages */
  userSenderName: string;
  /** Log prefix for streaming errors */
  streamingError: string;
  /** Fallback error message while processing a request */
  genericProcessingError: string;
  /** Error shown when the model provider reports rate limiting */
  rateLimitExceeded: string;
  /** Error shown when the model provider reports quota exhaustion */
  quotaExceeded: string;
  /** Error shown when the current request is cancelled */
  requestCancelled: string;
  /** aria-label for the chat transcript */
  chatHistory: string;
  /** aria-label for the loading response indicator */
  loadingResponse: string;
  /** aria-label for the send-message action */
  sendMessageAriaLabel?: string;
  /** aria-label for the stop-generation action */
  stopGeneratingAriaLabel?: string;
  /** Header text for mention suggestions */
  suggestionsHeader?: string;
}

//  Button Menu Strings

export interface IButtonMenuStrings {
  /** Fallback trigger label when no button text or selected item is available */
  noDataAvailable: string;
}

//  MegaMenu Strings

/**
 * Strings used by the responsive MegaMenu control
 */
export interface IMegaMenuStrings {
  /** Accessible label for the desktop navigation region */
  ariaLabel: string;
  /** Accessible label and drawer title for the mobile menu */
  mobileMenuLabel: string;
  /** Accessible label for the mobile drawer close button */
  closeMobileMenuLabel: string;
  /** Suffix used by the desktop overflow button */
  overflowMenuLabel: string;
}

//  GanttChart Strings

/**
 * Strings used by the reusable GanttChart control
 */
export interface IGanttChartStrings {
  /** Default task-name column header */
  columnTaskName: string;
  /** Default start-date column header */
  columnStartDate: string;
  /** Default duration column header */
  columnDuration: string;
  /** Default end-date column header */
  columnEndDate: string;
  /** Default progress column header */
  columnProgress: string;
  /** Loading label while tasks are being prepared */
  loadingTasks: string;
  /** Empty-state title */
  emptyTitle: string;
  /** Empty-state description */
  emptyDescription: string;
  /** Error-state title/prefix */
  errorPrefix: string;
  /** Accessible region label for the chart */
  ariaLabel: string;
}

//  AI Chat Strings

export interface IAiChatStrings {
  title: string;
  ariaLabel: string;
  messages: string;
  placeholder: string;
  defaultWelcomeMessage: string;
  assistantName: string;
  userName: string;
  emptyTitle: string;
  emptySubtitle: string;
  mcpServers: string;
  mentions: string;
  attachFiles: string;
  removeAttachment: string;
  openAttachment: string;
  fileLimitReached: string;
  send: string;
  stop: string;
  enterToSend: string;
  thinking: string;
  sources: string;
  enabled: string;
  queued: string;
  sending: string;
  streaming: string;
  received: string;
  failed: string;
  cancelled: string;
  requestCancelled: string;
  genericError: string;
  requestFailed: string;
  missingSubmitHandler: string;
}

//  World Map Strings   

/**
 * Strings used by the WorldMap component
 */
export interface IWorldMapStrings {
  /** Loading message for map style */
  loadingMapStyle: string;
  /** "Coordinates:" label in tooltip */
  coordinates: string;
  /** "Zoom in" tooltip/aria-label */
  zoomIn: string;
  /** "Zoom out" tooltip/aria-label */
  zoomOut: string;
  /** "Reset map" tooltip */
  resetMap: string;
  /** "Reset" aria-label */
  reset: string;
  /** Flag image alt template, with {0}=country name */
  flagAlt: string;
}

//  Location Picker Strings

/**
 * Strings used by the LocationPicker component
 */
export interface ILocationPickerStrings {
  /** Trigger text when nothing is selected */
  placeholder: string;
  /** Label above the search box inside the popover */
  searchPlaceholder: string;
  /** Message shown while the map style loads */
  loadingMapStyle: string;
  /** Message shown while a geocoding request is running */
  searching: string;
  /** Message shown when a search returns nothing */
  noResults: string;
  /** Hint telling the user how to pick a location */
  pickHint: string;
  /** Label for the coordinate readout */
  coordinates: string;
  /** Label for the address readout */
  address: string;
  /** Message shown when no address could be resolved */
  noAddress: string;
  /** Clear button label */
  clear: string;
  /** Confirm button label */
  ok: string;
  /** Cancel button label */
  cancel: string;
  /** Aria label for the trigger button */
  selectLocation: string;
  /** Aria label for the draggable map marker */
  markerLabel: string;
  /** Error message shown when geocoding fails */
  geocodeError: string;
}

//  AI Search Control Strings 

/**
 * Strings used by the AISearchControl component
 */
export interface IAISearchControlStrings {
  /** Default placeholder text */
  placeholder: string;
  /** Error when Azure OpenAI is not configured */
  notConfiguredError: string;
  /** Generic error during AI search generation */
  generationError: string;
}

//  AI Search Icon Example Strings

export interface IAISearchIconExampleStrings {
  title: string;
  standardIcon: string;
  smallSize: string;
  mediumSize: string;
  largeSize: string;
  extraLargeSize: string;
  customColors: string;
  usageInButtons: string;
  primaryButton: string;
  aiSearch: string;
  secondaryButton: string;
  smartSearch: string;
  iconOnlyButton: string;
  usageExampleCode: string;
}

//  Item Picker Strings 

/**
 * Strings used by the ItemPicker component
 */
export interface IItemPickerStrings {
  /** Default placeholder */
  placeholder: string;
  /** "No results found" message */
  noResultsFound: string;
  /** "Searching…" loading message */
  searching: string;
  /** "Loading more…" infinite scroll message */
  loadingMore: string;
  /** aria-label for selected items group */
  selectedItems: string;
  /** aria-label for search input */
  searchItems: string;
  /** Label for the retry action shown on load errors. Optional for backward compatibility. */
  retry?: string;
  /** Label for the action that clears the current selection. Optional for backward compatibility. */
  clearSelection?: string;
  /** aria-label for expanding a tree node. Optional for backward compatibility. */
  expandNode?: string;
  /** aria-label for collapsing a tree node. Optional for backward compatibility. */
  collapseNode?: string;
}

//  People Picker Strings

/**
 * Strings used by the PeoplePicker component.
 *
 * People selection reuses the same labels as the generic item picker, but they
 * are exposed under their own namespace so the people control can be localised
 * and themed independently of `ItemPicker`.
 */
export interface IPeoplePickerStrings {
  /** Search input placeholder */
  placeholder: string;
  /** "No results found" message */
  noResultsFound: string;
  /** "Searching…" loading message */
  searching: string;
  /** "Loading more…" infinite scroll message */
  loadingMore: string;
  /** aria-label for selected people group */
  selectedItems: string;
  /** aria-label for search input */
  searchItems: string;
  /** Label for the retry action shown on load errors. Optional for backward compatibility. */
  retry?: string;
  /** Label for the action that clears the current selection. Optional for backward compatibility. */
  clearSelection?: string;
}

//  List Item Activity Message Strings 

/**
 * Strings used by the ListItemActivityMessage component
 */
export interface IListItemActivityStrings {
  /** "You" — when the current user is the actor */
  you: string;
  /** "accessed this" */
  accessed: string;
  /** "commented on this" */
  commented: string;
  /** "created this" */
  created: string;
  /** "deleted this" */
  deleted: string;
  /** "edited this" */
  edited: string;
  /** "mentioned you in this" */
  mentioned: string;
  /** "moved this" */
  moved: string;
  /** "renamed this" */
  renamed: string;
  /** "restored this" */
  restored: string;
  /** "shared this" */
  shared: string;
  /** "versioned this" */
  versioned: string;
}

//  List Item Attachments Strings

/**
 * Strings used by the ListItemAttachments component
 */
export interface IListItemAttachmentsStrings {
  /** Placeholder title when the item has no attachments. */
  placeholderTitle: string;
  /** Placeholder description when the item has no attachments. */
  placeholderDescription: string;
  /** Placeholder call-to-action button. */
  placeholderButton: string;
  /** Toolbar button that opens the file picker. */
  addAttachment: string;
  /** Accessible name of the hidden file input. */
  uploadInputLabel: string;
  /** Accessible name of the attachments region. */
  attachmentsLabel: string;
  /** Accessible name of the delete button of an attachment. */
  deleteAttachment: string;
  /** Accessible name of the open button of an attachment. */
  openAttachment: string;
  /** Accessible name of the download button of an attachment. */
  downloadAttachment: string;
  /** Title of the delete confirmation dialog. */
  deleteDialogTitle: string;
  /** Body of the delete confirmation dialog. `{0}` is replaced by the file name. */
  deleteDialogMessage: string;
  /** Confirm button of the delete dialog. */
  deleteDialogConfirm: string;
  /** Cancel button of the delete dialog. */
  deleteDialogCancel: string;
  /** Toast shown after a successful upload. `{0}` is replaced by the file name. */
  uploadSuccess: string;
  /** Toast shown after a successful delete. `{0}` is replaced by the file name. */
  deleteSuccess: string;
  /** Error shown when loading attachments fails. `{0}` is replaced by the message. */
  loadError: string;
  /** Error shown when an upload fails. `{0}` is the file name, `{1}` the message. */
  uploadError: string;
  /** Error shown when a delete fails. `{0}` is the file name, `{1}` the message. */
  deleteError: string;
  /** Error shown when a file exceeds `maxFileSize`. `{0}` is the file name. */
  fileTooLarge: string;
  /** Error shown when `maxAttachments` is reached. */
  tooManyAttachments: string;
  /** Error shown when the control has no SPFx context. */
  missingContext: string;
  /** Loading state label. */
  loading: string;
  /** Empty state label used by the list modes. */
  empty: string;
  /** Column header for the file name. */
  nameColumn: string;
  /** Column header for the file size. */
  sizeColumn: string;
  /** Column header for the last modification date. */
  modifiedColumn: string;
  /** Column header for the row actions. */
  actionsColumn: string;
  /** Summary of the attachment count. `{0}` is replaced by the count. */
  attachmentCount: string;
  /** Label of the pending (not yet uploaded) badge. */
  pending: string;
  /** Label of the "upload pending files" action. */
  uploadPending: string;
}

//  List Item Comments Strings

/**
 * Strings used by the ListItemComments component
 */
export interface IListItemCommentsStrings {
  /** Heading shown above the comment list. */
  commentsLabel: string;
  /** Summary of the comment count. `{0}` is replaced by the count. */
  commentCount: string;
  /** Placeholder of the comment composer. */
  composerPlaceholder: string;
  /** Accessible name of the comment composer. */
  composerLabel: string;
  /** Hint shown below the composer. `{0}` is the length, `{1}` the maximum. */
  composerHint: string;
  /** Submit button of the composer. */
  postComment: string;
  /** Accessible name of the like action. */
  likeComment: string;
  /** Accessible name of the unlike action. */
  unlikeComment: string;
  /** Accessible name of the delete action. */
  deleteComment: string;
  /** Accessible name of the refresh action. */
  refresh: string;
  /** Accessible name of the error dismiss action. */
  dismiss: string;
  /** Title of the error message bar. */
  errorTitle: string;
  /** Title of the delete confirmation dialog. */
  deleteDialogTitle: string;
  /** Body of the delete confirmation dialog. */
  deleteDialogMessage: string;
  /** Confirm button of the delete dialog. */
  deleteDialogConfirm: string;
  /** Cancel button of the delete dialog. */
  deleteDialogCancel: string;
  /** Loading state label. */
  loading: string;
  /** Label of the "load more" action. */
  loadingMore: string;
  /** Label of the "load more" button. */
  loadMore: string;
  /** Title of the empty state. */
  placeholderTitle: string;
  /** Description of the empty state. */
  placeholderDescription: string;
}

//  Input Field Strings 

/**
 * Strings used by the InputField component
 */
export interface IInputFieldStrings {
  /** Required field error for text inputs */
  fieldRequired: string;
  /** Required field error for number inputs */
  numberRequired: string;
  /** Error when a non-numeric value is entered */
  invalidNumber: string;
  /** Error when value is below the minimum (use {0} for min value) */
  valueMustBeAtLeast: string;
  /** Error when value exceeds the maximum (use {0} for max value) */
  valueMustBeAtMost: string;
}

//  Search Control Strings  

/**
 * Strings used by the SearchControl component
 */
export interface ISearchControlStrings {
  /** Default placeholder text */
  placeholder: string;
}

//  Mermaid Diagram Strings 

/**
 * Strings used by the MermaidDiagram component
 */
export interface IMermaidDiagramStrings {
  /** Loading message while diagram is being rendered */
  loading: string;
  /** Title for error state */
  errorTitle: string;
  /** Detailed error message */
  errorMessage: string;
  /** Message when no diagram source is provided */
  noSource: string;
  /** Rendered diagram aria-label */
  ariaLabel?: string;
}

//  Dropzone Strings 

/**
 * Strings used by the Dropzone component
 */
export interface IDropzoneStrings {
  /** Default "Drop files here" label/aria-label */
  dropHere: string;
  /** Message shown when files are being dragged over the dropzone */
  dragActive: string;
  /** Message when a dropped file is rejected */
  fileRejected: string;
  /** Message when a file exceeds the max size */
  fileTooLarge: string;
  /** Message when too many files are dropped */
  tooManyFiles: string;
  /** Loading state label */
  loading: string;
}

//  RichTextEditor Strings 

/**
 * Strings used by the RichTextEditor component
 */
export interface IRichTextEditorStrings {
  boldControlLabel: string;
  italicControlLabel: string;
  underlineControlLabel: string;
  strikeControlLabel: string;
  clearFormattingControlLabel: string;
  linkControlLabel: string;
  unlinkControlLabel: string;
  bulletListControlLabel: string;
  orderedListControlLabel: string;
  h1ControlLabel: string;
  h2ControlLabel: string;
  h3ControlLabel: string;
  h4ControlLabel: string;
  h5ControlLabel: string;
  h6ControlLabel: string;
  blockquoteControlLabel: string;
  alignLeftControlLabel: string;
  alignCenterControlLabel: string;
  alignRightControlLabel: string;
  alignJustifyControlLabel: string;
  codeControlLabel: string;
  codeBlockControlLabel: string;
  subscriptControlLabel: string;
  superscriptControlLabel: string;
  colorPickerControlLabel: string;
  unsetColorControlLabel: string;
  highlightControlLabel: string;
  hrControlLabel: string;
  undoControlLabel: string;
  redoControlLabel: string;
  sourceCodeControlLabel: string;
  linkEditorInputLabel: string;
  linkEditorInputPlaceholder: string;
  linkEditorExternalLink: string;
  linkEditorInternalLink: string;
  linkEditorSave: string;
  colorPickerCancel: string;
  colorPickerClear: string;
  colorPickerColorPicker: string;
  colorPickerPalette: string;
  colorPickerSave: string;
  tasksControlLabel: string;
  tasksSinkLabel: string;
  tasksLiftLabel: string;
  fontFamilyControlLabel: string;
  fontFamilyDefaultLabel: string;
  imageUploadControlLabel: string;
  bgColorPickerControlLabel: string;
  emojiPickerControlLabel: string;
  toolbarAriaLabel: string;
  /** Prefix used to build color aria-labels, e.g. "Set text color" → "Set text color #ff0000" */
  setTextColorLabel: string;
  /** Prefix used to build background-color aria-labels */
  setBackgroundColorLabel: string;
  // Table controls
  tableInsertControlLabel: string;
  tableDeleteControlLabel: string;
  tableAddColumnBeforeControlLabel: string;
  tableAddColumnAfterControlLabel: string;
  tableDeleteColumnControlLabel: string;
  tableAddRowBeforeControlLabel: string;
  tableAddRowAfterControlLabel: string;
  tableDeleteRowControlLabel: string;
  tableMergeOrSplitCellControlLabel: string;
  tableToggleHeaderColumnControlLabel: string;
  tableToggleHeaderRowControlLabel: string;
  tableToggleColumnLinesControlLabel: string;
  tableToggleRowLinesControlLabel: string;
}

// CompactCalendar Strings

export interface ICompactCalendarStrings {
  /** Label shown when no events for selected day */
  noEvents: string;
  /** Label for all-day events */
  allDay: string;
  /** Short weekday names (length 7, starting from Sunday index 0) */
  shortDays: [string, string, string, string, string, string, string];
  /** Label for the "Today" button in the toolbar */
  today: string;
  /** Tooltip for the "Previous" navigation button */
  previous: string;
  /** Tooltip for the "Next" navigation button */
  next: string;
}

/** Strings used by the SharePoint / OneDrive file picker trigger. */
export interface ISPFilePickerStrings {
  selectFromSharePoint: string;
  selectFile: string;
}

//  Folder Picker Strings

/**
 * Strings used by the FolderPicker component
 */
export interface IFolderPickerStrings {
  /** Default placeholder for the folder search input */
  placeholder: string;
  /** Message shown when the current folder has no sub-folders */
  noResultsFound: string;
  /** Message shown while the first page of folders is loading */
  searching: string;
  /** Message shown while an additional page of folders is loading */
  loadingMore: string;
  /** Label for the retry action shown on load errors */
  retry: string;
  /** aria-label for the folder path bar */
  pathLabel: string;
  /** Label for the action that navigates to the parent folder */
  goUp: string;
  /** Label for the action that opens the selected folder */
  openFolder: string;
  /** Label for the action that reloads the current folder */
  refresh: string;
  /** Secondary text for a folder with a known child count */
  itemCount: string;
  /** Secondary text for a folder with no children */
  emptyFolder: string;
  /** Label for the action that commits the pending tree selection */
  ok?: string;
  /** Label for the action that discards the pending tree selection */
  cancel?: string;
  /** aria-label for the folder tree shown inside the picker popover */
  selectFolders?: string;
}

//  Taxonomy Picker Strings

/**
 * Strings used by the TaxonomyPicker component
 */
export interface ITaxonomyPickerStrings {
  /** Default placeholder shown while no term is selected */
  placeholder: string;
  /** Message shown when the term set has no terms */
  noResultsFound: string;
  /** Message shown while the first page of terms is loading */
  searching: string;
  /** Message shown while an additional page of terms is loading */
  loadingMore: string;
  /** Label for the retry action shown on load errors */
  retry: string;
  /** Label for the action that commits the pending tree selection */
  ok?: string;
  /** Label for the action that discards the pending tree selection */
  cancel?: string;
  /** aria-label for the term tree shown inside the picker popover */
  selectTerms?: string;
  /** aria-label prefix for a term's action menu */
  termActions?: string;
}

//  Content Type Picker Strings

/**
 * Strings used by the ContentTypePicker component
 */
export interface IContentTypePickerStrings {
  /** Default placeholder shown while no content type is selected */
  placeholder: string;
  /** Message shown when no content types match the search */
  noResultsFound: string;
  /** Message shown while the first page of content types is loading */
  searching: string;
  /** Message shown while an additional page of content types is loading */
  loadingMore: string;
  /** Label for the retry action shown on load errors */
  retry: string;
  /** Generic error message prefix */
  error: string;
}

//  Spotlight Strings

/**
 * Strings used by the Spotlight component
 */
export interface ISpotlightStrings {
  /** Placeholder text for the search input */
  searchPlaceholder: string;
  /** Message displayed when no actions match the search query */
  nothingFound: string;
  /** Dialog aria-label */
  searchAriaLabel: string;
  /** Actions list aria-label */
  actions?: string;
}

//  Placeholder Strings

/**
 * Strings used by the Placeholder component
 */
export interface IPlaceholderStrings {
  /** Hint shown on the icon when the section is not configured yet */
  notConfigured: string;
  /** Default label for the configure action */
  configure: string;
}

//  News Feed Strings

/**
 * Strings used by the NewsFeed component
 */
export interface INewsFeedStrings {
  /** aria-label for the news feed region */
  ariaLabel: string;
  /** aria-label for the filmstrip layout region */
  filmstripAriaLabel: string;
}

//  NewsTrendingFeed Strings

/**
 * Strings used by the NewsTrendingFeed component
 */
export interface INewsTrendingFeedStrings {
  /** Default widget title when none is provided by the consumer */
  defaultTitle: string;
  /** Tooltip for the "view all" button */
  viewAll: string;
}

//  ListView Strings

export interface IListViewStrings {
  noItems: string;
  loading: string;
  loadingMore: string;
}

//  CloudDrive Strings

export interface ICloudDriveStrings {
  openDrive: string;
  noDriveInformation: string;
  personalDrive: string;
  storageGB: string;
  storageInformation: string;
  percentUsed: string;
  used: string;
  of: string;
  available: string;
  deleted: string;
  state: string;
  storageDistributionGB: string;
  storageOverviewGB: string;
  driveDetails: string;
  provider: string;
  driveType: string;
  owner: string;
  created: string;
  lastModified: string;
}

//  Email Strings

export interface IEmailStrings {
  loading: string;
  noEmails: string;
  flaggedClickToUnflag: string;
  flagComplete: string;
  flagForFollowUp: string;
  highImportance: string;
  lowImportance: string;
  hasAttachments: string;
  reply: string;
  openEmailTooltip?: string;
  forwarded: string;
  draft: string;
  unknownSender: string;
}

//  EmojiPicker Strings

export interface IEmojiPickerStrings {
  searchPlaceholder: string;
  categoriesAriaLabel: string;
  listAriaLabel: string;
  noResults: string;
  skinTone: string;
  skinToneDefault: string;
  skinToneLight: string;
  skinToneMediumLight: string;
  skinToneMedium: string;
  skinToneMediumDark: string;
  skinToneDark: string;
  categorySmileysEmotion: string;
  categoryPeopleBody: string;
  categoryAnimalsNature: string;
  categoryFoodDrink: string;
  categoryActivities: string;
  categoryTravelPlaces: string;
  categoryObjects: string;
  categorySymbols: string;
  categoryFlags: string;
}

//  IconPicker Strings

export interface IIconPickerStrings {
  allIconSets: string;
  /** Label for the uncategorized dynamic Iconify category */
  allIcons?: string;
  searchPlaceholder: string;
  iconSetPlaceholder: string;
  categoryPlaceholder: string;
  loading: string;
  typeToSearchAllIconSets: string;
  noIconsFound: string;
  /** Optional translations for built-in category names */
  categoryLabels?: Record<string, string>;
}

//  Anniversaries Strings

export interface IAnniversariesStrings {
  defaultTitle: string;
  emptyMessage: string;
  viewAllAriaLabel: string;
  loading: string;
  nextUp: string;
  year: string;
  years: string;
  congratulate: string;
}

//  UserProfile Strings

export interface IUserProfileStrings {
  infoMessage: string;
  basicInformation: string;
  firstName: string;
  enterFirstName: string;
  lastName: string;
  enterLastName: string;
  displayName: string;
  enterDisplayName: string;
  displayNameHintCreate: string;
  jobAndOrganization: string;
  jobTitle: string;
  enterJobTitle: string;
  department: string;
  enterDepartment: string;
  companyName: string;
  enterCompanyName: string;
  employeeId: string;
  enterEmployeeId: string;
  employeeType: string;
  employeeTypePlaceholder: string;
  location: string;
  officeLocation: string;
  enterOfficeLocation: string;
  streetAddress: string;
  enterStreetAddress: string;
  city: string;
  enterCity: string;
  stateOrProvince: string;
  enterStateOrProvince: string;
  postalCode: string;
  enterPostalCode: string;
  country: string;
  enterCountry: string;
  usageLocation: string;
  usageLocationPlaceholder: string;
  usageLocationHint: string;
  contactInformation: string;
  mobilePhone: string;
  enterMobilePhone: string;
  email: string;
  enterEmailAddress: string;
  invalidEmail: string;
  businessPhones: string;
  addPhone: string;
  enterBusinessPhone: string;
  removePhone: string;
  otherEmailAddresses: string;
  addEmail: string;
  removeEmail: string;
  preferencesAndAccount: string;
  preferredLanguage: string;
  preferredLanguagePlaceholder: string;
  preferredLanguageHint: string;
  mailNickname: string;
  enterMailAlias: string;
  userType: string;
  userTypePlaceholder: string;
  accountEnabled: string;
  dismissError: string;
  reset: string;
  delete: string;
  deleting: string;
  create: string;
  creating: string;
  update: string;
  updating: string;
}

//  NewsStats Strings

export interface INewsStatsStrings {
  views: string;
  likes: string;
  comments: string;
  share: string;
}

//  Select controls Strings

export interface ISelectControlsStrings {
  selectDate: string;
  selectMonth: string;
  selectWeek: string;
  selectTime: string;
  selectTimePlaceholder: string;
}

//  MyLicenses Strings

export interface IMyLicensesStrings {
  license: string;
  description: string;
  category: string;
  status: string;
  seats: string;
  columns: string;
  noLicensesFound: string;
}

//  Teams Strings

export interface ITeamsStrings {
  team: string;
  visibility: string;
  archived: string;
  public: string;
  loadingTeams: string;
  noTeamsFound: string;
}

//  UserGroups Strings

export interface IUserGroupsStrings {
  group: string;
  groupType: string;
  email: string;
  notAvailable: string;
  loadingGroups: string;
  noGroupsFound: string;
}

// ─── Event Feed Layout Strings ────────────────────────────────

/**
 * Strings used by EventFeedAgenda, EventFeedGrouped, EventFeedKanban, and EventFeedSplit
 */
export interface IEventFeedStrings {
  /** "Today" — agenda date band header */
  today: string;
  /** "Tomorrow" — agenda date band header */
  tomorrow: string;
  /** Empty state when a column or group has no events */
  noEvents: string;
  /** Kanban column header for upcoming events */
  kanbanUpcoming: string;
  /** Kanban column header for ongoing events */
  kanbanOngoing: string;
  /** Kanban column header for past events */
  kanbanPast: string;
  /** Kanban column header for cancelled events */
  kanbanCancelled: string;
  /** aria-label for the event feed region */
  ariaLabel: string;
  /** aria-label for the event filmstrip region */
  filmstripAriaLabel: string;
  /** Empty-state title for event mini list */
  noUpcomingEvents: string;
  /** Empty-state description for event mini list */
  noScheduledEvents: string;
}

// ─── Event Card Strings ─────────────────────────────────────────

/**
 * Strings shared across EventCard, EventBigCard, EventCardCompact, and EventCardMeta
 */
export interface IEventCardStrings {
  /** Label when event spans the entire day */
  allDay: string;
  /** Fallback location label for virtual events without a specific meeting URL title */
  online: string;
  /** Button text to join a virtual event */
  join: string;
  /** Prefix for the organizer tooltip, e.g. "Organized by John" */
  organizedBy: string;
  /** Suffix after attendee count, e.g. "5 attending" or "5 / 10 attending" */
  attending: string;
  /** Status badge — event is currently live */
  statusLive: string;
  /** Status badge — event was cancelled */
  statusCancelled: string;
  /** Status badge — event is past / overdue */
  statusOverdue: string;
  /** Tooltip and aria-label for downloading this event as a calendar file */
  addToCalendar: string;
}

//  Apps Strings

/**
 * Strings used by Apps, AppsSettingsDialog, AppEditForm and related rows.
 */
export interface IAppsStrings {
  tilesView: string;
  listView: string;
  manageApps: string;
  noAppsConfigured: string;
  close: string;
  manageAppsTitle: string;
  manageAppsDescription: string;
  back: string;
  addApp: string;
  editApp: string;
  permanentApps: string;
  yourApps: string;
  noAppsAddedYet: string;
  cantChange: string;
  dragToReorder: string;
  editItem: string;
  removeItem: string;
  titleLabel: string;
  titlePlaceholder: string;
  urlLabel: string;
  urlPlaceholder: string;
  descriptionLabel: string;
  descriptionPlaceholder: string;
  imageUrlLabel: string;
  imageUrlPlaceholder: string;
  iconLabel: string;
  currentIcon: string;
  selectIcon: string;
  clearIcon: string;
  previewLabel: string;
  colorLabel: string;
  whenImageAndIconSetDisplay: string;
  imageOption: string;
  iconOption: string;
  cancel: string;
  save: string;
  urlMustStartWithHttpOrHttps: string;
  enterValidUrlExample: string;
  imageUrlMustPointToImageFile: string;
  enterValidImageUrlExample: string;
}

export interface IColorPickerStrings {
  /** Label for red channel */
  red: string;
  /** Label for green channel */
  green: string;
  /** Label for blue channel */
  blue: string;
  /** Label for alpha/opacity channel */
  alpha: string;
  /** Label for hue channel */
  hue: string;
  /** Label for saturation channel */
  saturation: string;
  /** Label for lightness channel */
  lightness: string;
  /** Label for hex input */
  hex: string;
  /** Label for the copy button or action */
  copy: string;
  /** Aria label for the saturation panel */
  saturationPanel: string;
  /** Aria label for the hue slider */
  hueSlider: string;
  /** Aria label for the alpha slider */
  alphaSlider: string;
  /** Tooltip for eye dropper button */
  eyeDropper: string;
  /** Tooltip for switching between color input formats */
  toggleColorFormat: string;
  /** Aria label for swatch color */
  swatchColor: string;
  /** Theme picker – "Brand" group label */
  themeBrand: string;
  /** Theme picker – "Neutral" group label */
  themeNeutral: string;
  /** Theme picker – "Status" group label */
  themeStatus: string;
  /** Theme picker – aria label */
  themeColors: string;
  /** Aria label for shade slider */
  shade: string;
  /** "(selected)" suffix for selected theme swatch */
  selected: string;
  /** "Selected color" prefix for selected-color aria-label (e.g. "Selected color: #ff0000") */
  selectedColor: string;
  /** "colors" suffix for group aria-label (e.g. "Brand colors") */
  groupColors: string;
  /** Aria label for the entire swatches group */
  colorSwatches: string;
  /** Optional labels for the built-in theme swatches. Custom labels remain caller-owned. */
  themeLabels?: Record<string, string>;
}

/** Strings used by the PhotoAlbum control. */
export interface IPhotoAlbumStrings {
  album: string;
  empty: string;
  previous: string;
  next: string;
  close: string;
  zoomIn: string;
  zoomOut: string;
  resetZoom: string;
  startSlideshow: string;
  stopSlideshow: string;
  fullscreen: string;
  exitFullscreen: string;
  loading: string;
  infiniteScrollArea: string;
  retry: string;
  complete: string;
  loadMore: string;
  sortable: string;
  viewer: string;
  photo: string;
  controls: string;
  thumbnails: string;
  viewPhoto: string;
}

/** Strings used by the PdfViewer control. */
export interface IPdfViewerStrings {
  viewer: string;
  controls: string;
  loading: string;
  loadError: string;
  noFile: string;
  previousPage: string;
  currentPage: string;
  pageOf: string;
  nextPage: string;
  zoomOut: string;
  zoomLevel: string;
  zoomIn: string;
  resetZoom: string;
  rotatePage: string;
  showThumbnails: string;
  showOutline: string;
}

/** Strings used by the QRCode control. */
export interface IQRCodeStrings {
  code: string;
  actions: string;
  copyEncodedValue: string;
  copy: string;
  download: string;
  downloadFormat: string;
  generationError: string;
}

/** Strings used by the DetailsList control. */
export interface IDetailsListStrings {
  list: string;
  listHeader: string;
  selectAllRows: string;
  selection: string;
  selectRow: string;
  resizeColumn: string;
  loading: string;
  loadingMore: string;
  empty: string;
}

/** Strings used by the TextControl editor and its toolbar. */
export interface ITextControlStrings {
  editor: string;
  toolbar: string;
  /**
   * ImageTextOverlay free-positioning handle labels. Optional because they
   * were introduced after the initial localization rollout; locales that do
   * not provide them fall back to the English values through the deep-merge
   * chain (same pattern as fontFamily above).
   */
  moveOverlayContent?: string;
  resizeOverlayLeft?: string;
  resizeOverlayRight?: string;
  formatPainter: string;
  bold: string;
  italic: string;
  underline: string;
  strikethrough: string;
  link: string;
  removeLink: string;
  superscript: string;
  subscript: string;
  clearFormatting: string;
  moreFormatting: string;
  listAndParagraphOptions: string;
  indent: string;
  outdent: string;
  normalSpacing: string;
  noSpacing: string;
  insertImage: string;
  fontSize: string;
  /**
   * Font family picker labels. Optional because they were introduced after
   * the initial localization rollout; locales that do not provide them fall
   * back to the English values through the deep-merge chain.
   */
  fontFamily?: string;
  fontDefault?: string;
  fontMixed?: string;
  brandCenterFonts?: string;
  standardFonts?: string;
  customFonts?: string;
  fontColor: string;
  highlightColors: string;
  colorPalette: string;
  automatic: string;
  themeColors: string;
  standardColors: string;
  moreCustomColors: string;
  noColor: string;
  backToColors: string;
  apply: string;
  textStyle: string;
  heading1: string;
  heading2: string;
  heading3: string;
  heading4: string;
  normal: string;
  pullQuote: string;
  monospaced: string;
  textAlignment: string;
  alignLeft: string;
  center: string;
  alignRight: string;
  justify: string;
  bulletedList: string;
  bulletLibrary: string;
  bullet: string;
  circle: string;
  square: string;
  noneRemoveBullets: string;
  numberedList: string;
  numberingLibrary: string;
  numbers: string;
  alphabetUppercase: string;
  alphabetLowercase: string;
  romanNumeralsLarge: string;
  romanNumerals: string;
  startNewList: string;
  continueList: string;
  startListAt: string;
  noneRemoveNumbers: string;
  startingNumber: string;
  insertTable: string;
  selectTableSize: string;
  rowsByColumns: string;
  tableFormatting: string;
  tableStyle: string;
  plain: string;
  subtleHeader: string;
  header: string;
  alternatingRows: string;
  columnHeader: string;
  tableColor: string;
  tableThemeColors: string;
  colorFill: string;
  resetToDefault: string;
  cellFillThemeColors: string;
  cellFillHighlightColors: string;
  tableBorders: string;
  noBorders: string;
  border: string;
  borderProperties: string;
  weight: string;
  style: string;
  color: string;
  insertTableRowsOrColumns: string;
  insertRowAbove: string;
  insertRowBelow: string;
  insertColumnLeft: string;
  insertColumnRight: string;
  deleteTableContent: string;
  deleteRow: string;
  deleteColumn: string;
  deleteTable: string;
  addTextOutsideTable: string;
  addEmptyLineBefore: string;
  addEmptyLineAfter: string;
  splitMergedCell: string;
  splitCellHorizontally: string;
  splitCellVertically: string;
  mergeSelectedCells: string;
  cellAlignment: string;
  cellAlignmentOptions: string;
  topLeft: string;
  topCenter: string;
  topRight: string;
  middleLeft: string;
  middleCenter: string;
  middleRight: string;
  bottomLeft: string;
  bottomCenter: string;
  bottomRight: string;
  tableAlignment: string;
  alignTableLeft: string;
  alignTableCenter: string;
  alignTableRight: string;
  tableAccessibility: string;
  firstRowHeader: string;
  firstColumnHeader: string;
  alternativeText: string;
  tableAlternativeText: string;
  tableAlternativeTextDescription: string;
  description: string;
  linkAddress: string;
  textToDisplay: string;
  openInNewTab: string;
  validLinkAddress: string;
  cancel: string;
  save: string;
  /** Labels for palette and table color options, keyed by the option's internal label. */
  colorLabels: Record<string, string>;
}

/** Strings used by the HeatMap control. */
export interface IHeatMapStrings {
  ariaLabel: string;
}

/** Strings used by the Progress control. */
export interface IProgressStrings {
  /** Accessible label for the overall progress indicator. */
  overallProgress: string;
  /** Accessible label for the actions list. */
  actions: string;
  /** Visible and accessible percent text, with {0}=percentage (0-100). */
  percentComplete: string;
  /** Accessible state label for actions that have not started. */
  notStarted: string;
  /** Accessible state label for the action in progress. */
  inProgress: string;
  /** Accessible state label for finished actions. */
  finished: string;
  /** Accessible state label for errored actions. */
  errored: string;
  /** Accessible label for a single action, with {0}=position, {1}=total, and {2}=title. */
  actionLabel: string;
}

/** Strings used by the Survey control. */
export interface ISurveyStrings {
  ariaLabel: string;
  noQuestions: string;
  chooseFiles: string;
  dropFiles: string;
  removeFile: string;
  video: string;
}

/** Strings used by the RichTextEditor image crop dialog. */
export interface IRichTextEditorCropStrings {
  title: string;
  zoom: string;
  rotation: string;
  reset: string;
  cancel: string;
  processing: string;
  applyCrop: string;
  error: string;
}

//  Master Interface 

/**
 * Master interface for all library strings
 * Each key is a component namespace
 */
export interface ILibraryStrings {
  /** Common/shared strings */
  common: ICommonStrings;
  /** KPI card strings */
  kpi: IKpiStrings;
  /** No KPIs configured card strings */
  noKpis: INoKpisStrings;
  /** Calendar control strings (reuses existing IStrings) */
  calendar: ICalendarStrings;
  /** Mentions / chat strings */
  mensions: IMensionsStrings;
  /** Exported mentions example strings */
  mensionsExample?: IMensionsExampleStrings;
  /** Share dialog strings */
  shareDialog: IShareDialogStrings;
  /** User card / presence strings */
  userCard: IUserCardStrings;
  /** Dashboard strings */
  dashboard: IDashboardStrings;
  /** AI assistant strings */
  aiAssistant: IAIAssistantStrings;
  /** Provider-agnostic AI chat control strings */
  aiChat?: IAiChatStrings;
  /** ButtonMenu strings */
  buttonMenu?: IButtonMenuStrings;
  /** MegaMenu strings */
  megaMenu: IMegaMenuStrings;
  /** GanttChart strings */
  ganttChart: IGanttChartStrings;
  /** World map strings */
  worldMap: IWorldMapStrings;
  /** Location picker strings */
  locationPicker?: ILocationPickerStrings;
  /** AI search control strings */
  aiSearchControl: IAISearchControlStrings;
  /** Exported AI search icon example strings */
  aiSearchIconExample?: IAISearchIconExampleStrings;
  /** Item picker strings */
  itemPicker: IItemPickerStrings;
  /** People picker strings */
  peoplePicker?: IPeoplePickerStrings;
  /** List item activity message strings */
  listItemActivity: IListItemActivityStrings;
  /** List item attachments strings */
  listItemAttachments?: IListItemAttachmentsStrings;
  /** List item comments strings */
  listItemComments?: IListItemCommentsStrings;
  /** Input field strings */
  inputField: IInputFieldStrings;
  /** Search control strings */
  searchControl: ISearchControlStrings;
  /** Mermaid diagram strings */
  mermaidDiagram: IMermaidDiagramStrings;
  /** Dropzone strings */
  dropzone: IDropzoneStrings;
  /** RichTextEditor strings */
  richTextEditor: IRichTextEditorStrings;
  /** CompactCalendar strings */
  compactCalendar: ICompactCalendarStrings;
  /** SharePoint / OneDrive file picker strings */
  spFilePicker?: ISPFilePickerStrings;
  /** Folder picker strings */
  folderPicker?: IFolderPickerStrings;
  /** Taxonomy picker strings */
  taxonomyPicker?: ITaxonomyPickerStrings;
  /** Content Type picker strings */
  contentTypePicker?: IContentTypePickerStrings;
  /** Spotlight strings */
  spotlight: ISpotlightStrings;
  /** Placeholder strings */
  placeholder: IPlaceholderStrings;
  /** ColorPicker strings */
  colorPicker: IColorPickerStrings;
  /** PhotoAlbum strings */
  photoAlbum?: IPhotoAlbumStrings;
  /** PdfViewer strings */
  pdfViewer?: IPdfViewerStrings;
  /** QRCode strings */
  qrCode?: IQRCodeStrings;
  /** DetailsList strings */
  detailsList?: IDetailsListStrings;
  /** TextControl strings */
  textControl?: ITextControlStrings;
  /** HeatMap strings */
  heatMap?: IHeatMapStrings;
  /** CallToActionGroup strings */
  callToActionGroup?: ICallToActionGroupStrings;
  /** Progress strings */
  progress?: IProgressStrings;
  /** Survey strings */
  survey?: ISurveyStrings;
  /** RichTextEditor image crop strings */
  richTextEditorCrop?: IRichTextEditorCropStrings;
  /** NewsFeed strings */
  newsFeed: INewsFeedStrings;
  /** NewsTrendingFeed strings */
  newsTrendingFeed: INewsTrendingFeedStrings;
  /** EventCard / EventBigCard / EventCardCompact / EventCardMeta strings */
  eventCard: IEventCardStrings;
  /** EventFeed layout UI strings (agenda, grouped, kanban, split) */
  eventFeed: IEventFeedStrings;
  /** ListView strings */
  listView?: IListViewStrings;
  /** CloudDrive strings */
  cloudDrive?: ICloudDriveStrings;
  /** Email card/list strings */
  email?: IEmailStrings;
  /** EmojiPicker strings */
  emojiPicker?: IEmojiPickerStrings;
  /** IconPicker strings */
  iconPicker?: IIconPickerStrings;
  /** Anniversaries strings */
  anniversaries?: IAnniversariesStrings;
  /** UserProfile strings */
  userProfile?: IUserProfileStrings;
  /** NewsStats strings */
  newsStats?: INewsStatsStrings;
  /** Shared select day/month/week/time strings */
  selectControls?: ISelectControlsStrings;
  /** MyLicenses strings */
  myLicenses?: IMyLicensesStrings;
  /** Teams strings */
  teams?: ITeamsStrings;
  /** UserGroups strings */
  userGroups?: IUserGroupsStrings;
  /** Apps control strings */
  apps?: IAppsStrings;
  /** Task card / task list strings */
  task?: ITaskStrings;
  /** My-team component strings */
  myTeam?: IMyTeamStrings;
  /** Recently Used Insights strings */
  recentlyUsedInsights?: IRecentlyUsedInsightsStrings;
  /** Recently Shared Insights strings */
  recentlySharedInsights?: IRecentlySharedInsightsStrings;
  /** Trending Insights strings */
  trendingInsights?: ITrendingInsightsStrings;
  /** OrganizationChart control strings */
  organizationChart?: IOrganizationChartStrings;
  /** CompanyDirectory control strings */
  companyDirectory?: ICompanyDirectoryStrings;
  /** ThemeManager / ThemePicker control strings */
  themeManager: IThemeManagerStrings;
  /** SiteMegaMenu control strings */
  siteMegaMenu: ISiteMegaMenuStrings;
  /** M365 Service Health widget strings (SiteMegaMenu private widget) */
  m365ServiceHealth: IM365ServiceHealthStrings;
}

// ─── Task Strings ─────────────────────────────────────────────────────────────

export interface ITaskStrings {
  noTasks: string;
  loadingTasks: string;
  urgent: string;
  important: string;
  lowPriority: string;
  completed: string;
  markNotStarted: string;
  markComplete: string;
  inMyDay: string;
  reminderSet: string;
  recurringTask: string;
  hasAttachments: string;
  /** Singular "more assignee" suffix, e.g. "1 more assignee" */
  moreAssignee: string;
  /** Plural "more assignees" suffix, e.g. "3 more assignees" */
  moreAssignees: string;
}

// ─── My Team Strings ──────────────────────────────────────────────────────────

export interface IMyTeamStrings {
  peers: string;
  directReports: string;
  noPeers: string;
  noDirectReports: string;
  allLoaded: string;
  allPeersLoaded: string;
  loadingMore: string;
  noUser: string;
  /** Tooltip label for the member actions button */
  actions: string;
  /** Label shown above the manager card */
  manager: string;
  startChat: string;
  sendEmail: string;
  makeCall: string;
  startVideoCall: string;
}

// Re-export calendar sub-interfaces for convenience
export type {
  ICalendarStrings,
  ICalendarControlStrings,
  ISelectCalendarViewStrings,
  IEventPopoverCardStrings,
  IEventDetailsPopoverStrings,
  IDayViewStrings,
  IToolbarStrings,
  IWeekViewStrings,
  ICalendarMonthStrings,
  ISelectWeekStrings,
};

// ─── Recently Used Insights Strings ──────────────────────────────────────────

export interface IRecentlyUsedInsightsStrings {
  /** Retry button label in the error state */
  retry: string;
  /** Refresh button label in the header */
  refresh: string;
  /** Empty-state message */
  noItems: string;
  /** Prefix before the last-accessed date, e.g. "Accessed 1/1/2025" */
  accessed: string;
  /** Column header for the item name */
  nameColumn: string;
  /** Empty state used inside the virtualized grid */
  noContentForUser: string;
}

// ─── Recently Shared Insights Strings ────────────────────────────────────────

export interface IRecentlySharedInsightsStrings {
  /** Retry button label in the error state */
  retry: string;
  /** Refresh button label in the header */
  refresh: string;
  /** Empty-state message */
  noItems: string;
  /** Column header for the item name */
  nameColumn: string;
  /** Prefix before the shared date */
  shared: string;
  /** Prefix before the sharing user */
  by: string;
  /** Empty state used inside the virtualized grid */
  noGroupsForUser: string;
}

// ─── Trending Insights Strings ────────────────────────────────────────────────

export interface ITrendingInsightsStrings {
  /** Retry button label in the error state */
  retry: string;
  /** Refresh button label in the header */
  refresh: string;
  /** Empty-state message */
  noItems: string;
  /** Label prefix for the trending score line, e.g. "Trending score: 0.95" */
  trendingScore: string;
  /** Column header for the item name/title column */
  nameColumn?: string;
}

// ─── CallToActionGroup Strings ───────────────────────────────────────────────

export interface ICallToActionGroupStrings {
  /** Title of the edit-mode section header that lists the group's actions */
  groupTitle: string;
  /** Visible label of the edit-mode button that appends a new action item */
  add: string;
  /** Accessible label of the per-item edit button */
  edit: string;
  /** Accessible label of the per-item remove button */
  remove: string;
  /** Accessible label of the per-item duplicate button */
  duplicate: string;
  /** Accessible label template of the per-item reorder drag handle, with {0}=label */
  dragHandle: string;
  /** Label of the item text field in the editor form */
  label: string;
  /** Label of the action type selector (button/link) */
  type: string;
  /** Option label for button items in the type selector */
  typeButton: string;
  /** Option label for link items in the type selector */
  typeLink: string;
  /** Label of the Fluent size selector */
  size: string;
  /** Label of the Fluent appearance selector */
  appearance: string;
  /** Label of the destination URL field (both buttons and links) */
  url: string;
  /** Checkbox label for opening the destination in a new window */
  openInNewWindow: string;
  /** Label of the icon editor trigger */
  icon: string;
  /** Confirmation button in the editor form */
  confirm: string;
  /** Caption of the live, non-interactive preview inside the editor form */
  preview: string;
  /** Validation error when the destination URL fails the protocol allowlist */
  invalidUrl: string;
  /** Validation error when no valid destination (URL or host action) is set */
  destinationRequired: string;
}
