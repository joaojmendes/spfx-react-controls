/**
 * componentProps.ts
 *
 * Type-safe property definitions that import REAL interfaces from
 * @spteck/spfx-react-controls so prop names are validated at compile time.
 *
 * The helper `defineProps<T>()` constrains the keys of the metadata object
 * to `keyof T`, meaning that if a property is renamed or removed in the
 * library, TypeScript will flag it here immediately.
 */

import type {
  IPropertyDefinition,
  IInterfaceDefinition,
} from '../components/ControlProps';

/* ─── Real prop interfaces from the library ─── */
import type {
  IActivityItemProps,
  IDetailsListProps,
  ICardProps,
  IFluentUIProviderProps,
  IAdaptiveCardHostProps,
  IContentRendererProps,
  IMarkdownRendererProps,
  ILivePersonaProps,
  ITypographyControlProps,
  IRenderDialogProps,
  IRenderDrawerProps,
  IRenderHeaderProps,
  PopupProps,
  IBreadcrumbProps,
  IButtonMenuProps,
  IButtonMenuOption,
  ICustomControlBarProps,
  IListToolbarProps,
  IToolbarItem,
  IKpiCardProps,
  IKpisProps,
  ICalendarControlProps,
  ICompactCalendarProps,
  ISelectDayProps,
  ISelectMonthProps,
  ISelectWeekProps,
  ISelectTimeProps,
  SelectViewProps,
  IDropdownFieldProps,
  IconButtonProps,
  IItemPickerProps,
  IInputFieldProps,
  ISearchControlProps,
  IVideoPlayerProps,
  MaplibreWorldMapProps,
  ILocationPickerProps,
  IRenderSpinnerProps,
  IShowMessageProps,
  IErrorDisplayProps,
  IRenderLabelProps,
  IStackProps,
  IGridProps,
  ILayoutProps,
  ICenterProps,
  IContainerProps,
  IAspectRatioProps,
  ISpaceProps,
  ICarouselProps,
  IAppsHandle,
  IAppsProps,
  IDashboardProps,
  INavigationProps,
  ISplitPaneProps,
  IMermaidDiagramProps,
  ILocalizationProviderProps,
  IDropzoneProps,
  ISpotlightProps,
  ISpotlightActionData,
  IColorPickerSketchProps,
  IColorPickerChromeProps,
  IColorPickerColorfulProps,
  IColorPickerWheelProps,
  IColorPickerCircleProps,
  IColorPickerCompactProps,
  IColorPickerBlockProps,
  IColorPickerSliderProps,
  IColorPickerThemeProps,
  ISkeletonLoaderProps,
  IBlockquoteProps,
  IMarqueeProps,
  ISpoilerProps,
  IAccordionProps,
  IAccordionItemProps,
  IAccordionItemHeadingProps,
  IAccordionItemButtonProps,
  IAccordionItemPanelProps,
  IAccordionItemStateProps,
  IBackgroundImageProps,
  IImageTextOverlayProps,
  ITimelineProps,
  ITimelineItemProps,
  IStepperProps,
  IStepperStepProps,
  IInlineSVGProps,
  IOTPFieldProps,
  IPlaceholderProps,
  IRichTextEditorProps,
  TextControlProps,
  IEmojiPickerProps,
  IIconPickerProps,
  IIconCollection,
  IIconCollectionCategory,
  IHeroProps,
  IHeroItem,
  IHeroRotation,
  IEventCardProps,
  IEventCardCompactProps,
  IEventBigCardProps,
  IEventFeedProps,
  IEventFeedItem,
  IEventMiniCardProps,
  IEventMiniListProps,
  INewsCardProps,
  INewsCardCompactProps,
  INewsBigCardProps,
  INewsItem,
  INewsFeedProps,
  INewsFeedItem,
  INewsTrendingFeedProps,
  ITeamsProps,
  ITeam,
  IUserGroupsProps,
  IGroupMembership,
  ICloudDriveProps,
  ICloudDriveInfo,
  IMyLicensesProps,
  IAppItem,
  ILicense,
  IRecentlyUsedInsightsProps,
  IRecentlyUsedItem,
  IRecentlySharedInsightsProps,
  IRecentlySharedItem,
  IRecentlySharedUser,
  ITrendingInsightsProps,
  ITrendingItem,
  IEmailCardProps,
  IEmailListProps,
  IEmailItem,
  IEmailAddress,
  IEmailAttachment,
  ITaskCardProps,
  ITaskListProps,
  ITaskItem,
  ITaskAssignee,
  ITaskChecklistItem,
  ITaskAttachment,
  IMyTeamProps,
  IOrganizationChartProps,
  IChoiceGroupProps,
  IPollProps,
  IAniversariesProps,
  IMegaMenuProps,
  ISiteMegaMenuProps,
  PdfViewerProps,
  PhotoAlbumProps,
  QRCodeProps,
  HeatMapProps,
  ISitePickerProps,
  ITeamPickerProps,
  ITeamChannelPickerProps,
  IPeoplePickerProps,
  IListPickerProps,
  IFieldPickerProps,
  IContentTypePickerProps,
  IFieldCollectionDataProps,
  IFileTypeIconProps,
  IFolderPickerProps,
  ITaxonomyPickerProps,
  ITermSetNavigationProps,
  ISecurityTrimmedControlProps,
  ITreeControlProps,
  IUserCardProps,
  IStackedUsersProps,
  IListItemAttachmentsProps,
  IListItemCommentsProps,
  IProgressProps,
  IProgressAction,
} from '@spteck/spfx-react-controls';
import type { IGanttChartProps } from '@spteck/spfx-react-controls/gantt';

type PropMeta = Omit<IPropertyDefinition, 'name'>;

function defineProps<T>(
  meta: Partial<Record<keyof T, PropMeta>>,
): IPropertyDefinition[] {
  return Object.entries(meta).map(([name, definition]) => ({
    name,
    ...(definition as PropMeta),
  }));
}

function definePropsUntyped(
  meta: Record<string, PropMeta>,
): IPropertyDefinition[] {
  return Object.entries(meta).map(([name, definition]) => ({
    name,
    ...definition,
  }));
}

const BREADCRUMB_ITEM_DEF: IInterfaceDefinition = {
  name: 'IBreadcrumbItem',
  properties: [
    { name: 'label', type: 'string', required: true },
    { name: 'onClick', type: '() => void' },
    { name: 'icon', type: 'JSX.Element' },
  ],
};

const BUTTON_MENU_OPTION_DEF: IInterfaceDefinition = {
  name: 'IButtonMenuOption',
  properties: defineProps<IButtonMenuOption>({
    key: { type: 'string', required: true, description: 'Unique key. Required for selectable items; also used for controlled selection.' },
    text: { type: 'string', required: true, description: 'Display label, or header text when itemType is "header".' },
    icon: { type: 'React.ReactElement', description: 'Optional icon rendered before the text.' },
    selected: { type: 'boolean', description: 'Initial selection hint when value or selectedKeys is not provided.' },
    disabled: { type: 'boolean', description: 'Disables this option.' },
    description: { type: 'string', description: 'Optional secondary description under the item label.' },
    color: { type: 'string', description: 'Optional accent color for the option.' },
    itemType: { type: "'radio' | 'checkbox' | 'item' | 'divider' | 'header'", description: 'Per-option menu item rendering mode.' },
    secondaryContent: { type: 'React.ReactNode', description: 'Optional trailing content rendered on the right side of the menu item.' },
  }),
};

const CONTROL_ITEM_DEF: IInterfaceDefinition = {
  name: 'IControlItem',
  properties: [
    { name: 'id', type: 'string', required: true },
    { name: 'name', type: 'string', required: true },
    { name: 'icon', type: 'JSX.Element | string' },
  ],
};

const TOOLBAR_ITEM_DEF: IInterfaceDefinition = {
  name: 'IToolbarItem',
  properties: defineProps<IToolbarItem>({
    key: { type: 'string', required: true, description: 'Unique key for the toolbar item.' },
    label: { type: 'string', description: 'Button label text.' },
    tooltip: { type: 'string', description: 'Tooltip content shown on hover.' },
    icon: { type: 'React.ReactElement', description: 'Icon rendered in the button.' },
    onClick: { type: '() => void', description: 'Click handler for the toolbar action.' },
    disabled: { type: 'boolean', description: 'Disables the toolbar action.' },
    visible: { type: 'boolean', description: 'Controls whether the item is rendered.' },
    group: { type: 'string', description: 'Group name used to visually group related items.' },
    isFarItem: { type: 'boolean', description: 'Marks this item as a far-side toolbar item.' },
    appearance: { type: 'ToolbarButtonProps["appearance"]', description: 'Fluent UI toolbar button appearance.' },
    onRender: { type: '() => React.ReactElement', description: 'Custom render function for complete control over the item.' },
    dividerAfter: { type: 'boolean', description: 'Adds a divider after this item.' },
    dividerBefore: { type: 'boolean', description: 'Adds a divider before this item.' },
    ariaLabel: { type: 'string', description: 'Accessible label override.' },
  }),
};

const ATTENDEE_DEF: IInterfaceDefinition = {
  name: 'IAttendee',
  properties: [
    { name: 'id', type: 'string', required: true, description: 'Unique identifier for the attendee' },
    { name: 'name', type: 'string', required: true, description: 'Display name of the attendee' },
    { name: 'email', type: 'string', required: true, description: 'Email address of the attendee' },
    { name: 'role', type: 'string', description: "Role of the attendee (e.g. 'required', 'optional', 'resource')" },
    { name: 'imageUrl', type: 'string', description: "URL of the attendee's profile image" },
  ],
};

const EVENT_DEF: IInterfaceDefinition = {
  name: 'IEvent',
  properties: [
    { name: 'id', type: 'string', required: true, description: 'Unique identifier for the event' },
    { name: 'title', type: 'string', required: true, description: 'Display title of the event' },
    { name: 'start', type: 'string', required: true, description: 'Start date/time as an ISO 8601 string' },
    { name: 'end', type: 'string', required: true, description: 'End date/time as an ISO 8601 string' },
    { name: 'isFullDay', type: 'boolean', description: 'Whether the event spans the entire day' },
    { name: 'attendees', type: 'IAttendee[]', interfaceDefinition: ATTENDEE_DEF, description: 'List of attendees for the event' },
    { name: 'category', type: 'string', description: "Category or tag for the event (e.g. 'meeting', 'focus')" },
    { name: 'description', type: 'string', description: 'Detailed description or body of the event' },
    { name: 'location', type: 'string', description: 'Location where the event takes place' },
    { name: 'importance', type: 'string', description: "Importance level (e.g. 'low', 'normal', 'high')" },
    { name: 'isOrganizer', type: 'boolean', description: 'Whether the current user is the organizer' },
    { name: 'sensitivity', type: 'string', description: "Sensitivity classification (e.g. 'normal', 'private', 'confidential')" },
    { name: 'type', type: 'string', description: "Event type identifier (e.g. 'singleInstance', 'occurrence')" },
    { name: 'isOnlineMeeting', type: 'boolean', description: 'Whether the event is an online meeting' },
    { name: 'onRenderInMonthView', type: '(event: IEvent) => JSX.Element', description: 'Custom render callback for the month view' },
    { name: 'onRenderInWeekView', type: '(event: IEvent) => JSX.Element', description: 'Custom render callback for the week view' },
    { name: 'onRenderInDayView', type: '(event: IEvent) => JSX.Element', description: 'Custom render callback for the day view' },
    { name: 'enableOnHouver', type: 'boolean', description: 'Whether to enable the hover interaction' },
    { name: 'imageUrl', type: 'string', description: 'URL of an image to display with the event' },
    { name: 'weblink', type: 'string', description: 'Web link to the event source (e.g. Outlook web URL)' },
    { name: 'color', type: 'AvatarNamedColor', description: 'Named color for the event indicator' },
  ],
};

const CALENDAR_CONTROL_STRINGS_DEF: IInterfaceDefinition = {
  name: 'ICalendarControlStrings',
  properties: [
    { name: 'daysOfWeek', type: 'string[]', required: true, description: 'Localized day-of-week labels.' },
  ],
};

const SELECT_CALENDAR_VIEW_STRINGS_DEF: IInterfaceDefinition = {
  name: 'ISelectCalendarViewStrings',
  properties: [
    { name: 'month', type: 'string', required: true, description: 'Month view label.' },
    { name: 'week', type: 'string', required: true, description: 'Week view label.' },
    { name: 'day', type: 'string', required: true, description: 'Day view label.' },
  ],
};

const EVENT_POPOVER_CARD_STRINGS_DEF: IInterfaceDefinition = {
  name: 'IEventPopoverCardStrings',
  properties: [
    { name: 'timeSeparator', type: 'string', required: true, description: 'Separator between start and end times.' },
    { name: 'hourSuffix', type: 'string', required: true, description: 'Suffix added to hour display.' },
  ],
};

const EVENT_DETAILS_POPOVER_STRINGS_DEF: IInterfaceDefinition = {
  name: 'IEventDetailsPopoverStrings',
  properties: [
    { name: 'start', type: 'string', required: true, description: 'Start time label.' },
    { name: 'end', type: 'string', required: true, description: 'End time label.' },
    { name: 'location', type: 'string', required: true, description: 'Location label.' },
    { name: 'attendees', type: 'string', required: true, description: 'Attendees label.' },
    { name: 'details', type: 'string', required: true, description: 'Details label.' },
  ],
};

const DAY_VIEW_STRINGS_DEF: IInterfaceDefinition = {
  name: 'IDayViewStrings',
  properties: [
    { name: 'allDay', type: 'string', required: true, description: 'All-day label.' },
  ],
};

const TOOLBAR_STRINGS_DEF: IInterfaceDefinition = {
  name: 'IToolbarStrings',
  properties: [
    { name: 'today', type: 'string', required: true, description: 'Today button label.' },
    { name: 'previous', type: 'string', required: true, description: 'Previous button label.' },
    { name: 'next', type: 'string', required: true, description: 'Next button label.' },
  ],
};

const WEEK_VIEW_STRINGS_DEF: IInterfaceDefinition = {
  name: 'IWeekViewStrings',
  properties: [
    { name: 'allDay', type: 'string', required: true, description: 'All-day label in week view.' },
  ],
};

const CALENDAR_MONTH_STRINGS_DEF: IInterfaceDefinition = {
  name: 'ICalendarMonthStrings',
  properties: [
    { name: 'months', type: 'string[]', required: true, description: 'Full month names.' },
    { name: 'shortMonths', type: 'string[]', required: true, description: 'Abbreviated month names.' },
    { name: 'days', type: 'string[]', required: true, description: 'Full day names.' },
    { name: 'shortDays', type: 'string[]', required: true, description: 'Abbreviated day names.' },
    { name: 'goToToday', type: 'string', required: true, description: 'Go to today button label.' },
  ],
};

const SELECT_WEEK_STRINGS_DEF: IInterfaceDefinition = {
  name: 'ISelectWeekStrings',
  properties: [
    { name: 'selectWeekPlaceholder', type: 'string', required: true, description: 'Placeholder text displayed when selecting a week.' },
  ],
};

const CALENDAR_STRINGS_DEF: IInterfaceDefinition = {
  name: 'IStrings',
  properties: [
    { name: 'calendarControl', type: 'ICalendarControlStrings', required: true, description: 'Calendar control labels.', interfaceDefinition: CALENDAR_CONTROL_STRINGS_DEF },
    { name: 'selectCalendarView', type: 'ISelectCalendarViewStrings', required: true, description: 'View selector labels.', interfaceDefinition: SELECT_CALENDAR_VIEW_STRINGS_DEF },
    { name: 'eventPopoverCard', type: 'IEventPopoverCardStrings', required: true, description: 'Event popover card labels.', interfaceDefinition: EVENT_POPOVER_CARD_STRINGS_DEF },
    { name: 'eventDetailsPopover', type: 'IEventDetailsPopoverStrings', required: true, description: 'Event details popover labels.', interfaceDefinition: EVENT_DETAILS_POPOVER_STRINGS_DEF },
    { name: 'dayView', type: 'IDayViewStrings', required: true, description: 'Day view labels.', interfaceDefinition: DAY_VIEW_STRINGS_DEF },
    { name: 'toolbar', type: 'IToolbarStrings', required: true, description: 'Toolbar labels.', interfaceDefinition: TOOLBAR_STRINGS_DEF },
    { name: 'weekView', type: 'IWeekViewStrings', required: true, description: 'Week view labels.', interfaceDefinition: WEEK_VIEW_STRINGS_DEF },
    { name: 'calendarMonth', type: 'ICalendarMonthStrings', required: true, description: 'Month and day labels.', interfaceDefinition: CALENDAR_MONTH_STRINGS_DEF },
    { name: 'selectWeek', type: 'ISelectWeekStrings', required: true, description: 'Week selector labels.', interfaceDefinition: SELECT_WEEK_STRINGS_DEF },
  ],
};

const COMPACT_CALENDAR_STRINGS_DEF: IInterfaceDefinition = {
  name: 'ICompactCalendarStrings',
  properties: [
    { name: 'noEvents', type: 'string', required: true, description: 'Label shown when no events exist for the selected day.' },
    { name: 'allDay', type: 'string', required: true, description: 'Label for all-day events.' },
    { name: 'shortDays', type: '[string, string, string, string, string, string, string]', required: true, description: 'Short weekday names starting from Sunday index 0.' },
    { name: 'today', type: 'string', description: 'Today button label in the toolbar.' },
    { name: 'previous', type: 'string', description: 'Previous navigation tooltip.' },
    { name: 'next', type: 'string', description: 'Next navigation tooltip.' },
  ],
};

const ITEM_PICKER_OPTION_DEF: IInterfaceDefinition = {
  name: 'IItemPickerOption',
  properties: [
    { name: 'value', type: 'string', required: true },
    { name: 'text', type: 'string', required: true },
    { name: 'secondaryText', type: 'string' },
    { name: 'media', type: 'React.ReactNode' },
    { name: 'tagMedia', type: 'React.ReactNode' },
    { name: 'children', type: 'IItemPickerOption[]', description: 'Child options — declaring children turns the dropdown into an N-level tree' },
  ],
};

const ITEM_PICKER_PAGING_DEF: IInterfaceDefinition = {
  name: 'IItemPickerPagingInfo',
  properties: [
    { name: 'hasMore', type: 'boolean', required: true },
    { name: 'isLoading', type: 'boolean', required: true },
    { name: 'isLoadingMore', type: 'boolean', required: true },
  ],
};

const KPI_CARD_DATA_DEF: IInterfaceDefinition = {
  name: 'IKpiCardData',
  properties: [
    { name: 'identifier', type: 'string', required: true },
    { name: 'currentValue', type: 'number', required: true },
    { name: 'goal', type: 'number', required: true },
    { name: 'totalItems', type: 'number', required: true },
    { name: 'description', type: 'string', required: true },
    { name: 'title', type: 'string' },
    { name: 'goalMetric', type: 'EGoalMetric', description: 'LOWER_IS_BETTER (1) | HIGHER_IS_BETTER (2)' },
  ],
};

const APPS_LAYOUT_DEF: IInterfaceDefinition = {
  name: 'AppsLayout',
  kind: 'enum',
  properties: [
    { name: 'Tiles', type: "'tiles'", description: 'Render apps as responsive tiles.' },
    { name: 'List', type: "'list'", description: 'Render apps as compact rows.' },
  ],
};

const APP_ITEM_DEF: IInterfaceDefinition = {
  name: 'IAppItem',
  properties: defineProps<IAppItem>({
    id: { type: 'string', required: true, description: 'Stable app identifier used for rendering, editing, deleting, and reordering.' },
    title: { type: 'string', required: true, description: 'Display name shown on the tile or list row.' },
    description: { type: 'string', description: 'Optional secondary text shown in list layout and the settings dialog.' },
    linkUrl: { type: 'string', required: true, description: 'Destination URL opened by the built-in click handler.' },
    icon: { type: 'React.ReactNode', description: 'Custom React icon. Falls back to the first letter of the title when no visual source is provided.' },
    iconifyIcon: { type: 'string', description: 'Iconify icon id, such as "fluent:star-20-regular".' },
    color: { type: 'string', description: 'Fluent UI token value or CSS color used for icon badges.' },
    imageUrl: { type: 'string', description: 'Image source for product logos. Takes precedence over iconifyIcon unless preferIcon is true.' },
    preferIcon: { type: 'boolean', description: 'When true, uses icon or iconifyIcon even when imageUrl is also set.' },
    openInNewTab: { type: 'boolean', description: 'Open the link in a new tab. Default: true.' },
  }),
};

const APPS_HANDLE_DEF: IInterfaceDefinition = {
  name: 'IAppsHandle',
  properties: defineProps<IAppsHandle>({
    openSettings: { type: '() => void', required: true, description: 'Programmatically open the settings dialog.' },
    activateViewSelector: { type: '() => void', required: true, description: 'Reveal the tile/list selector when showViewSelector was initially false.' },
  }),
};

const DASHBOARD_CARD_DEF: IInterfaceDefinition = {
  name: 'IDashboardCard',
  properties: [
    { name: 'id', type: 'string', required: true },
    { name: 'cardTitle', type: 'string', required: true },
    { name: 'cardDescription', type: 'string' },
    { name: 'content', type: 'React.ReactElement', required: true },
    { name: 'defaultSpan', type: '{ spanCols: number; spanRows: number }' },
    { name: 'showZoom', type: 'boolean' },
    { name: 'headerAction', type: 'React.ReactNode' },
    { name: 'className', type: 'string' },
    { name: 'style', type: 'React.CSSProperties' },
  ],
};

const LAYOUT_CONFIG_DEF: IInterfaceDefinition = {
  name: 'ILayoutConfig',
  properties: [
    { name: 'areas', type: 'string[]', required: true },
    { name: 'columns', type: 'string', required: true },
    { name: 'rows', type: 'string', required: true },
  ],
};

const DROPDOWN_OPTION_DEF: IInterfaceDefinition = {
  name: 'IOption',
  properties: [
    { name: 'value', type: 'string', required: true },
    { name: 'text', type: 'string' },
    { name: 'disabled', type: 'boolean' },
    { name: 'checkIcon', type: 'React.ReactNode' },
  ],
};

const MAP_DATA_DEF: IInterfaceDefinition = {
  name: 'data',
  properties: [
    { name: 'id', type: 'string', required: true },
    { name: 'name', type: 'string', required: true },
    { name: 'imageUrl', type: 'string', required: true },
    { name: 'link', type: 'string', required: true },
    { name: 'coordinates', type: '[longitude: number, latitude: number]', required: true, description: 'Representative map point in [longitude, latitude] order' },
  ],
};

/* ═══════════════════════════════════════════════
 * Data & Display — DataShowcase
 * ═══════════════════════════════════════════════ */

const DETAILS_LIST_COLUMN_DEF: IInterfaceDefinition = {
  name: 'IColumn<T>',
  properties: [
    { name: 'key', type: 'string', required: true, description: 'Stable column identifier.' },
    { name: 'name', type: 'string', required: true, description: 'Visible column heading.' },
    { name: 'fieldName', type: 'keyof T & string', description: 'Item field used by the default cell renderer.' },
    { name: 'minWidth', type: 'number', required: true, description: 'Minimum column width in pixels.' },
    { name: 'maxWidth', type: 'number', description: 'Maximum column width in pixels.' },
    { name: 'currentWidth', type: 'number', description: 'Initial explicit width.' },
    { name: 'flexGrow', type: 'number', description: 'Relative share of justified free space.' },
    { name: 'targetWidthProportion', type: 'number', description: 'Alternative justified-layout weight.' },
    { name: 'ariaLabel', type: 'string', description: 'Accessible column name.' },
    { name: 'className', type: 'string', description: 'Additional cell class.' },
    { name: 'headerClassName', type: 'string', description: 'Additional header-cell class.' },
    { name: 'isRowHeader', type: 'boolean', description: 'Render cells as row headers.' },
    { name: 'isResizable', type: 'boolean', description: 'Enable pointer and keyboard resizing.' },
    { name: 'isMultiline', type: 'boolean', description: 'Allow wrapped cell content.' },
    { name: 'isPadded', type: 'boolean', description: 'Add trailing cell padding.' },
    { name: 'isSorted', type: 'boolean', description: 'Show the active sort state.' },
    { name: 'isSortedDescending', type: 'boolean', description: 'Set descending sort direction.' },
    { name: 'isFiltered', type: 'boolean', description: 'Show the filter indicator.' },
    { name: 'isGrouped', type: 'boolean', description: 'Compatibility metadata for grouped columns.' },
    { name: 'isIconOnly', type: 'boolean', description: 'Hide the text heading and retain icon/ARIA content.' },
    { name: 'isCollapsible', type: 'boolean', description: 'Reserved v8 compatibility metadata; no automatic v9 collapse behavior.' },
    { name: 'showSortIconWhenUnsorted', type: 'boolean', description: 'Keep the sort affordance visible before sorting.' },
    { name: 'columnActionsMode', type: 'ColumnActionsMode', description: 'Disable, enable, or show a dropdown affordance.' },
    { name: 'icon', type: 'React.ReactNode', description: 'Header icon.' },
    { name: 'data', type: 'unknown', description: 'Application metadata available on the column passed to callbacks.' },
    { name: 'sortAscendingAriaLabel', type: 'string', description: 'Ascending-sort icon label.' },
    { name: 'sortDescendingAriaLabel', type: 'string', description: 'Descending-sort icon label.' },
    { name: 'sortableAriaLabel', type: 'string', description: 'Unsorted affordance label.' },
    { name: 'filterAriaLabel', type: 'string', description: 'Filter icon label.' },
    { name: 'groupAriaLabel', type: 'string', description: 'Reserved compatibility label for grouped-column affordances.' },
    { name: 'onRender', type: '(item, index, column) => ReactNode', description: 'Custom cell renderer.' },
    { name: 'onRenderHeader', type: '(column) => ReactNode', description: 'Custom heading content.' },
    { name: 'onColumnClick', type: '(event, column) => void', description: 'Column click callback.' },
    { name: 'onColumnContextMenu', type: '(column, event) => void', description: 'Column context-menu callback.' },
    { name: 'onColumnKeyDown', type: '(event, column) => void', description: 'Column keyboard callback.' },
    { name: 'onColumnResize', type: '(width) => void', description: 'Column-local resize callback.' },
  ],
};

const DETAILS_LIST_GROUP_DEF: IInterfaceDefinition = {
  name: 'IDetailsListGroup<T>',
  properties: [
    { name: 'key', type: 'string', required: true, description: 'Stable group identifier.' },
    { name: 'name', type: 'string', required: true, description: 'Visible group name.' },
    { name: 'startIndex', type: 'number', required: true, description: 'First item index in the group.' },
    { name: 'count', type: 'number', required: true, description: 'Number of items in the group.' },
    { name: 'level', type: 'number', description: 'Nested indentation level.' },
    { name: 'isCollapsed', type: 'boolean', description: 'Controlled collapsed state.' },
    { name: 'children', type: 'IDetailsListGroup<T>[]', description: 'Nested child groups.' },
    { name: 'data', type: 'unknown', description: 'Application group metadata.' },
  ],
};

const ACTIVITY_ITEM_PERSONA_DEF: IInterfaceDefinition = {
  name: 'IActivityItemPersona',
  properties: [
    { name: 'key', type: 'React.Key', description: 'Stable React key for this persona.' },
    { name: 'text', type: 'string', description: 'V8-compatible display name used for initials and accessibility.' },
    { name: 'imageUrl', type: 'string', description: 'V8-compatible avatar image URL.' },
    { name: 'imageAlt', type: 'string', description: 'Alternative text for imageUrl.' },
    { name: 'imageInitials', type: 'string', description: 'V8-compatible custom initials.' },
    { name: 'name', type: 'string', description: 'Fluent UI v9 Avatar name.' },
    { name: 'image', type: 'AvatarProps["image"]', description: 'Fluent UI v9 Avatar image slot.' },
    { name: 'initials', type: 'AvatarProps["initials"]', description: 'Fluent UI v9 Avatar initials slot.' },
    { name: 'color', type: 'AvatarProps["color"]', description: 'Avatar color strategy or named color.' },
    { name: 'shape', type: '"circular" | "square"', description: 'Avatar shape.' },
  ],
};

export const activityItemProps = defineProps<IActivityItemProps>({
  activityDescription: { type: 'React.ReactNode', description: 'Rich description of the activity.' },
  activityDescriptionText: { type: 'string', description: 'Deprecated text alias for activityDescription.' },
  activityIcon: { type: 'React.ReactNode', description: 'Icon displayed when personas are not supplied.' },
  activityPersonas: { type: 'readonly IActivityItemPersona[]', description: 'Persona cluster displayed instead of activityIcon.', interfaceDefinition: ACTIVITY_ITEM_PERSONA_DEF },
  comments: { type: 'React.ReactNode', description: 'Rich comment content shown by the default normal renderer.' },
  commentText: { type: 'string', description: 'Deprecated text alias for comments.' },
  isCompact: { type: 'boolean', defaultValue: 'false', description: 'Use the single-line compact layout.' },
  onRenderActivityDescription: { type: 'ActivityItemRenderFunction', description: 'Replace or compose the default description renderer.' },
  onRenderComments: { type: 'ActivityItemRenderFunction', description: 'Replace or compose the default comments renderer.' },
  onRenderIcon: { type: 'ActivityItemRenderFunction', description: 'Replace or compose the icon or persona renderer.' },
  onRenderTimeStamp: { type: 'ActivityItemRenderFunction', description: 'Replace or compose the timestamp renderer.' },
  styles: { type: 'IActivityItemStyles', description: 'Emotion CSSObject overrides for every ActivityItem style slot.' },
  timeStamp: { type: 'React.ReactNode', description: 'Timestamp shown by the default normal renderer.' },
  beaconColorOne: { type: 'string', description: 'Inner compact beacon color.' },
  beaconColorTwo: { type: 'string', description: 'Outer compact beacon color.' },
  animateBeaconSignal: { type: 'boolean', defaultValue: 'false', description: 'Play the compact beacon, fade, and slide animations.' },
  className: { type: 'string', description: 'Additional root class name.' },
  style: { type: 'React.CSSProperties', description: 'Inline root styles.' },
});

export const detailsListProps = defineProps<IDetailsListProps<unknown>>({
  items: { type: 'readonly T[]', required: true, description: 'Rows to display.' },
  columns: { type: 'readonly IColumn<T>[]', required: true, description: 'Column definitions.', interfaceDefinition: DETAILS_LIST_COLUMN_DEF },
  getKey: { type: '(item: T, index: number) => React.Key', description: 'Stable item key resolver.' },
  setKey: { type: 'string', description: 'Resets uncontrolled selection when the data set identity changes.' },
  componentRef: { type: 'React.Ref<IDetailsList<T>>', description: 'Imperative focus, scroll, column, and selection API.' },
  className: { type: 'string', description: 'Additional root class.' },
  styles: { type: 'IDetailsListStyles', description: 'Root, viewport, grid, header, row, cell, and group-header style slots.' },
  height: { type: 'number', description: 'Scrollable viewport height.' },
  compact: { type: 'boolean', defaultValue: 'false', description: 'Use compact default row height.' },
  layoutMode: { type: 'DetailsListLayoutMode', defaultValue: 'justified', description: 'Justify columns or retain fixed widths.' },
  constrainMode: { type: 'ConstrainMode', description: 'Reserved v8 compatibility option; current v9 rendering is horizontally scrollable in both modes.' },
  isHeaderVisible: { type: 'boolean', defaultValue: 'true', description: 'Show the sticky column header.' },
  selectionMode: { type: 'SelectionMode', defaultValue: 'multiple', description: 'None, single, or multiple row selection.' },
  checkboxVisibility: { type: 'CheckboxVisibility', defaultValue: 'onHover', description: 'On-hover, always-visible, or hidden selection controls.' },
  selectedKeys: { type: 'ReadonlySet<React.Key> | readonly React.Key[]', description: 'Controlled selected keys.' },
  defaultSelectedKeys: { type: 'readonly React.Key[]', description: 'Initial uncontrolled selected keys.' },
  selectionPreservedOnEmptyClick: { type: 'boolean', defaultValue: 'false', description: 'Keep selection when the blank grid surface is clicked.' },
  isSelectedOnFocus: { type: 'boolean', defaultValue: 'false', description: 'Select a row when it receives focus.' },
  disabledItemKeys: { type: 'ReadonlySet<React.Key> | readonly React.Key[]', description: 'Rows excluded from selection.' },
  onSelectionChanged: { type: '(change) => void', description: 'Selection callback with items and keys.' },
  onActiveItemChanged: { type: '(item, index, event) => void', description: 'Row focus callback.' },
  onItemInvoked: { type: '(item, index, event) => void', description: 'Enter-key and double-click invocation callback.' },
  onItemContextMenu: { type: '(item, index, event) => void | boolean', description: 'Row context-menu callback; return true to allow a parent Fluent Menu.' },
  onColumnHeaderClick: { type: '(event, column) => void', description: 'Shared column-header click callback.' },
  onColumnHeaderContextMenu: { type: '(column, event) => void', description: 'Shared header context-menu callback.' },
  onColumnResize: { type: '(column, width, index) => void', description: 'Shared column-resize callback.' },
  columnReorderOptions: { type: 'IColumnReorderOptions<T>', description: 'Column drag/drop callbacks and frozen boundaries.' },
  dragDropEvents: { type: 'IDetailsListRowDragDropEvents<T>', description: 'Row drag/drop eligibility and lifecycle callbacks.' },
  onRenderItemColumn: { type: '(item, index, column) => ReactNode', description: 'Fallback renderer for item columns.' },
  onRenderField: { type: '(props, defaultRender) => ReactNode', description: 'Cell render override.' },
  onRenderRow: { type: '(props, defaultRender) => ReactNode', description: 'Row render override.' },
  onRenderDetailsHeader: { type: '(props, defaultRender) => ReactNode', description: 'Header render override.' },
  onRenderDetailsFooter: { type: '(items) => ReactNode', description: 'Footer renderer.' },
  groups: { type: 'readonly IDetailsListGroup<T>[]', description: 'Contiguous or nested groups.', interfaceDefinition: DETAILS_LIST_GROUP_DEF },
  onToggleGroup: { type: '(group, isCollapsed) => void', description: 'Group expand/collapse callback.' },
  onRenderGroupHeader: { type: '(props, defaultRender) => ReactNode', description: 'Group-header render override.' },
  enableVirtualization: { type: 'boolean', description: 'Explicitly enable or disable row virtualization.' },
  rowHeight: { type: 'number', description: 'Fixed row height used for layout and virtualization.' },
  groupHeaderHeight: { type: 'number', defaultValue: '36', description: 'Fixed group-header height.' },
  overscanCount: { type: 'number', defaultValue: '5', description: 'Extra entries rendered around the viewport.' },
  initialFocusedIndex: { type: 'number', defaultValue: '0', description: 'Initial roving-tab-index target.' },
  onShouldVirtualize: { type: '(itemCount: number) => boolean', description: 'Runtime virtualization decision.' },
  enableInfiniteScroll: { type: 'boolean', defaultValue: 'false', description: 'Load pages near the viewport end after user scroll intent.' },
  infiniteScrollThreshold: { type: 'number', defaultValue: '160', description: 'Remaining pixels that trigger the next page.' },
  onLoadMore: { type: '() => void | Promise<void>', description: 'Next-page callback.' },
  hasNextPage: { type: 'boolean', defaultValue: 'false', description: 'Whether another page is available.' },
  isLoadingMore: { type: 'boolean', defaultValue: 'false', description: 'Controlled next-page loading state.' },
  isLoading: { type: 'boolean', defaultValue: 'false', description: 'Initial loading state when no rows are present.' },
  enableShimmer: { type: 'boolean', defaultValue: 'false', description: 'Replace rows with aligned skeleton placeholders.' },
  shimmerLines: { type: 'number', defaultValue: '10', description: 'Placeholder row count.' },
  ariaLabelForShimmer: { type: 'string', description: 'Grid label while shimmer is active.' },
  onRenderCustomPlaceholder: { type: '(rowProps, index, defaultRender) => ReactNode', description: 'Custom loading-row renderer.' },
  loadingMessage: { type: 'React.ReactNode', description: 'Initial loading content.' },
  loadingMoreMessage: { type: 'React.ReactNode', description: 'Next-page loading content.' },
  emptyState: { type: 'React.ReactNode', description: 'Content shown when there are no rows.' },
  ariaLabelForGrid: { type: 'string', defaultValue: 'Details list', description: 'Accessible grid name.' },
  ariaLabelForListHeader: { type: 'string', defaultValue: 'Column headers', description: 'Header row-group label.' },
  ariaLabelForSelectAllCheckbox: { type: 'string', defaultValue: 'Select all rows', description: 'Select-all checkbox label.' },
  ariaLabelForSelectionColumn: { type: 'string', defaultValue: 'Selection', description: 'Selection column label.' },
  getRowAriaLabel: { type: '(item: T) => string', description: 'Accessible row label resolver.' },
  getRowAriaDescribedBy: { type: '(item: T) => string | undefined', description: 'Accessible row description id resolver.' },
});

export const cardProps = defineProps<ICardProps>({
  cardHeader: { type: 'string | JSX.Element', description: 'Header content' },
  cardHeaderImage: { type: 'string | JSX.Element', description: 'Header image' },
  cardHeaderDescription: { type: 'string | JSX.Element', description: 'Header description text' },
  cardHeaderAction: { type: 'JSX.Element', description: 'Header action element' },
  cardPreviewLogo: { type: 'JSX.Element', description: 'Preview logo' },
  cardPreviewImage: { type: 'JSX.Element', description: 'Preview image' },
  cardPreviewPosition: { type: '"top" | "afterHeader" | "bottom"', description: 'Preview position' },
  cardBody: { type: 'string | JSX.Element', description: 'Card body content' },
  cardBodyClassName: { type: 'string', description: 'Body CSS class' },
  cardFooterAction: { type: 'JSX.Element', description: 'Footer action element' },
  cardFooterContent: { type: 'JSX.Element', description: 'Footer content' },
  padding: { type: 'string | TPading | TPaddingBreakPoints', description: 'Inner padding' },
  margin: { type: 'string | TPading | TPaddingBreakPoints', description: 'Outer margin' },
  background: { type: 'string', description: 'Background color' },
  className: { type: 'string', description: 'CSS class name' },
  width: { type: 'string | number', description: 'Card width' },
  height: { type: 'string | number', description: 'Card height' },
});

export const adaptiveCardHostProps = defineProps<IAdaptiveCardHostProps>({
  card: { type: 'object', required: true, description: 'Adaptive Card JSON template' },
  data: { type: '{ "$root": object }', description: 'Adaptive Card template data' },
  onInvokeAction: { type: '(action: IAdaptiveCardHostActionResult) => void', required: true, description: 'Action handler' },
  onError: { type: '(error: Error) => void', required: true, description: 'Error handler' },
  theme: { type: 'Theme', description: 'FluentUI theme object' },
  themeType: { type: 'AdaptiveCardHostThemeType', description: 'Adaptive Card theme type' },
  hostConfig: { type: 'object', description: 'Custom Adaptive Card host config' },
  context: { type: 'BaseComponentContext', description: 'Native SPFx context used to inject SharePoint values into card data.' },
  style: { type: 'React.CSSProperties', description: 'Inline styles' },
  className: { type: 'string', description: 'CSS class name' },
  onSetCustomElements: { type: '(registry: CardObjectRegistry<CardElement>) => void', description: 'Register custom elements' },
  onSetCustomActions: { type: '(registry: CardObjectRegistry<Action>) => void', description: 'Register custom actions' },
});

export const contentRendererProps = defineProps<IContentRendererProps>({
  content: { type: 'string | object | React.ReactNode', required: true, description: 'Content to render (HTML, Markdown, JSON, or Adaptive Card)' },
  forceType: { type: 'ContentType', description: 'Force a specific content type' },
  onTypeDetected: { type: '(result: IContentDetectionResult) => void', description: 'Content type detection callback' },
  context: { type: 'BaseComponentContext', description: 'Native SPFx context forwarded when rendering Adaptive Card content.' },
  theme: { type: 'AdaptiveCardHostThemeType', description: 'Theme for Adaptive Card rendering' },
  fluentTheme: { type: 'Theme', description: 'FluentUI theme' },
  onAdaptiveCardAction: { type: '(action: any) => void', description: 'Adaptive Card action handler' },
  className: { type: 'string', description: 'CSS class name' },
  debug: { type: 'boolean', description: 'Enable debug mode' },
});

export const markdownRendererProps = defineProps<IMarkdownRendererProps>({
  content: { type: 'string', required: true, description: 'Markdown string to render' },
  className: { type: 'string', description: 'Wrapper CSS class name' },
});

export const mermaidDiagramProps = defineProps<IMermaidDiagramProps>({
  source: { type: 'string', description: 'Mermaid diagram definition string. Takes priority over url.' },
  url: { type: 'string', description: 'URL pointing to a .mmd or plain-text file containing a Mermaid definition.' },
  theme: { type: '"default" | "neutral" | "dark" | "forest" | "base"', description: 'Mermaid theme to apply', defaultValue: '"default"' },
  backgroundColor: { type: 'string', description: 'Background color of the diagram container', defaultValue: '"transparent"' },
  className: { type: 'string', description: 'CSS class name for the root wrapper' },
  styles: { type: 'React.CSSProperties', description: 'Inline styles for the root wrapper' },
  width: { type: 'string | number', description: 'Fixed width for the diagram container' },
  height: { type: 'string | number', description: 'Fixed height for the diagram container' },
  zoomable: { type: 'boolean', description: 'Whether to allow the user to zoom/pan the SVG diagram', defaultValue: 'false' },
  onRendered: { type: '(svg: string) => void', description: 'Callback fired when the diagram is rendered successfully' },
  onError: { type: '(error: Error) => void', description: 'Callback fired when rendering fails' },
  loadingContent: { type: 'React.ReactNode', description: 'Custom loading indicator shown while fetching from URL' },
  errorContent: { type: '(error: Error) => React.ReactNode', description: 'Custom error indicator' },
});

export const ganttChartProps = defineProps<IGanttChartProps>({
  title: { type: 'React.ReactNode', description: 'Optional title rendered above the chart' },
  tasks: { type: 'GanttChartTask[]', description: 'SVAR-compatible task records to render' },
  links: { type: 'GanttChartLink[]', description: 'SVAR-compatible dependency links between tasks' },
  columns: { type: 'false | GanttChartColumn[]', description: 'Custom SVAR column definitions, or false to hide the grid' },
  visibleColumns: { type: "('text' | 'start' | 'duration' | 'end' | 'progress')[]", description: 'Preset default columns to show' },
  columnLabels: { type: 'Partial<GanttChartColumnLabels>', description: 'Override localized default column labels' },
  scale: { type: "'hour' | 'day' | 'week' | 'month' | 'quarter' | 'year'", description: 'Built-in time scale preset' },
  scales: { type: 'GanttChartScale[]', description: 'Custom SVAR scale definitions' },
  height: { type: 'number | string', description: 'Chart surface height' },
  minHeight: { type: 'number | string', description: 'Minimum chart surface height' },
  isDarkTheme: { type: 'boolean', description: 'Use dark SVAR theme wrapper and Fluent token mapping' },
  isLoading: { type: 'boolean', description: 'Show the localized loading state' },
  error: { type: 'string | Error | React.ReactNode', description: 'Show the localized error state' },
  messages: { type: 'IGanttChartMessages', description: 'Override localized state messages' },
  loadStylesheets: { type: 'boolean', description: 'Inject the SVAR stylesheet and icon font links' },
  ariaLabel: { type: 'string', description: 'Accessible region label. Defaults to the localized Gantt label.' },
});

export const livePersonaProps = defineProps<ILivePersonaProps>({
  upn: { type: 'string', required: true, description: 'User principal name (UPN) to display' },
  disableHover: { type: 'boolean', description: 'Disable hover card' },
  template: { type: 'string | JSX.Element', description: 'Custom display template' },
});

/* ═══════════════════════════════════════════════
 * Form Controls — FormShowcase
 * ═══════════════════════════════════════════════ */

export const dropdownFieldProps = defineProps<IDropdownFieldProps>({
  options: { type: 'IOption[]', required: true, description: 'Dropdown options', interfaceDefinition: DROPDOWN_OPTION_DEF },
  onChange: { type: '(selectedValue: string) => void', description: 'Selection change callback' },
  renderItem: { type: '(item: IOption) => JSX.Element', description: 'Custom option renderer' },
  validate: { type: '(value: string) => string', description: 'Validation function' },
  label: { type: 'string | JSX.Element', description: 'Field label' },
  placeholder: { type: 'string', description: 'Placeholder text' },
  defaultValue: { type: 'string', description: 'Default selected value (matched against option.value)' },
  message: { type: 'string', description: 'Validation message' },
  messageType: { type: '"error" | "info" | "warning"', description: 'Message severity' },
  required: { type: 'boolean', description: 'Mark as required' },
  size: { type: '"small" | "medium" | "large"', description: 'Control size' },
  hint: { type: 'string', description: 'Hint text' },
});

export const inputFieldProps = defineProps<IInputFieldProps>({
  value: { type: 'string | number', description: 'Current value of the input' },
  type: { type: "'text' | 'number'", description: 'Data type the input handles', defaultValue: "'text'" },
  shape: { type: "'circular' | 'normal'", description: 'Shape of the input — circular applies rounded pill styling', defaultValue: "'normal'" },
  onChange: { type: '(value: string | number) => void', description: 'Input change callback' },
  validate: { type: '(value: string | number) => string', description: 'Custom validation function returning error message or empty string' },
  label: { type: 'string | JSX.Element', description: 'Field label' },
  placeholder: { type: 'string', description: 'Placeholder text' },
  message: { type: 'string', description: 'Validation message' },
  messageType: { type: '"error" | "info" | "warning"', description: 'Message severity' },
  required: { type: 'boolean', description: 'Mark as required' },
  size: { type: '"small" | "medium" | "large"', description: 'Control size' },
  hint: { type: 'string', description: 'Hint text' },
  disabled: { type: 'boolean', description: 'Disables the input' },
  readOnly: { type: 'boolean', description: 'Makes the input read-only' },
  min: { type: 'number', description: 'Minimum value (number type only)' },
  max: { type: 'number', description: 'Maximum value (number type only)' },
  step: { type: 'number', description: 'Step value (number type only)' },
  contentBefore: { type: 'JSX.Element', description: 'Icon or element rendered before the input (prefix)' },
  contentAfter: { type: 'JSX.Element', description: 'Icon or element rendered after the input (suffix)' },
});

export const searchControlProps = defineProps<ISearchControlProps>({
  placeholder: { type: 'string', description: 'Placeholder text', defaultValue: '"Search…"' },
  onSearch: { type: '(searchQuery: string) => void', description: 'Callback when search is submitted (Enter key)' },
  onChange: { type: '(value: string) => void', description: 'Callback on every input change' },
  onClear: { type: '() => void', description: 'Callback when search is cleared' },
  disabled: { type: 'boolean', description: 'Disables the search box' },
  className: { type: 'string', description: 'Additional CSS class name' },
  width: { type: 'string | number', description: 'Width of the search box' },
  value: { type: 'string', description: 'Controlled value' },
  shape: { type: "'circular' | 'normal'", description: 'Shape of the search box', defaultValue: "'circular'" },
  contentBefore: { type: 'JSX.Element', description: 'Custom icon or element before the input' },
  size: { type: "'small' | 'medium' | 'large'", description: 'Size of the search box' },
});

export const calendarControlProps = defineProps<ICalendarControlProps>({
  events: { type: 'IEvent[]', required: true, description: 'Calendar events', interfaceDefinition: EVENT_DEF },
  defaultDate: { type: 'Date', description: 'Date initially displayed by the uncontrolled calendar. Defaults to today' },
  locale: { type: 'string | Locale', description: 'Locale used to format calendar dates. Defaults to the localization context or browser locale' },
  timeZone: { type: 'string', description: 'IANA time-zone used to group and format event instants. Defaults to the browser time-zone' },
  firstDayOfWeek: { type: '0 | 1 | 2 | 3 | 4 | 5 | 6', description: 'First weekday (0=Sunday). Defaults to the locale preference' },
  height: { type: 'string | number', description: 'Calendar height' },
  theme: { type: 'Theme', description: 'FluentUI theme' },
  onMonthChange: { type: '(date: Date) => void', description: 'Month navigation callback' },
  onDayChange: { type: '(date: Date) => void', description: 'Day selection callback' },
  onWeekChange: { type: '(date: Date) => void', description: 'Week navigation callback' },
  onNext: { type: '(date: Date) => void', description: 'Navigate next callback' },
  onPrev: { type: '(date: Date) => void', description: 'Navigate previous callback' },
  onViewChange: { type: '(view: string) => void', description: 'View change callback' },
  onDaySlotClick: { type: '(date: Date) => void', description: 'Day slot click callback' },
  defaultView: { type: 'ECalendarViews', description: 'Default view (month/week/day)' },
  strings: { type: 'IStrings', description: 'Localized strings', interfaceDefinition: CALENDAR_STRINGS_DEF },
});

export const compactCalendarProps = defineProps<ICompactCalendarProps>({
  date: { type: 'Date', required: true, description: 'The month to display' },
  onDateChange: { type: '(date: Date) => void', description: 'Called when the displayed month changes' },
  selectedDate: { type: 'Date | null', description: 'Currently selected date (controlled)' },
  defaultSelectedDate: { type: 'Date | null', description: 'Default selected date (uncontrolled)' },
  onSelectedDateChange: { type: '(date: Date | null) => void', description: 'Called when selected date changes' },
  events: { type: 'IEvent[]', description: 'Events to display', interfaceDefinition: EVENT_DEF },
  onDayClick: { type: '(date: Date) => void', description: 'Called when a day is clicked' },
  onEventClick: { type: '(event: IEvent, e: React.MouseEvent) => void', description: 'Called when an event is clicked' },
  onYearClick: { type: '() => void', description: 'Called when the year back button is clicked' },
  withWeekNumbers: { type: 'boolean', description: 'Show ISO week numbers', defaultValue: 'false' },
  firstDayOfWeek: { type: '0 | 1 | 2 | 3 | 4 | 5 | 6', description: 'First day of the week (0=Sun)', defaultValue: '1' },
  weekendDays: { type: 'number[]', description: 'Weekend day indices (0–6)', defaultValue: '[0, 6]' },
  consistentWeeks: { type: 'boolean', description: 'Always render 6 weeks', defaultValue: 'true' },
  highlightToday: { type: 'boolean', description: 'Highlight current day', defaultValue: 'true' },
  withOutsideDays: { type: 'boolean', description: 'Show days from adjacent months', defaultValue: 'false' },
  eventsHeaderFormat: { type: 'string', description: 'date-fns format for selected-day header', defaultValue: "'EEEE, MMMM d'" },
  renderHeader: { type: '(input) => ReactNode', description: 'Custom header renderer (ignored when showToolbar is true)' },
  renderEvent: { type: '(event, element) => ReactNode', description: 'Custom event item renderer' },
  showToolbar: { type: 'boolean', description: 'Show navigation toolbar (Today, month picker, prev/next)', defaultValue: 'false' },
  height: { type: 'string | number', description: 'Component height' },
  locale: { type: 'string | Locale', description: 'Locale used to format calendar dates' },
  strings: { type: 'Partial<ICompactCalendarStrings>', description: 'Localized strings override', interfaceDefinition: COMPACT_CALENDAR_STRINGS_DEF },
});

export const selectDayProps = defineProps<ISelectDayProps>({
  onSelected: { type: '(date: Date) => void', required: true, description: 'Day selection callback' },
  value: { type: 'Date', description: 'Currently selected date' },
  locale: { type: 'string | Locale', description: 'Locale used to format the selected date' },
  timeZone: { type: 'string', description: 'IANA time-zone used to display the selected date' },
});

export const selectMonthProps = defineProps<ISelectMonthProps>({
  onSelected: { type: '(date: Date) => void', required: true, description: 'Month selection callback' },
  value: { type: 'Date', description: 'Currently selected date' },
  locale: { type: 'string | Locale', description: 'Locale used to format the selected month' },
});

export const selectWeekProps = defineProps<ISelectWeekProps>({
  onSelected: { type: '(week: { startDate: Date; endDate: Date }) => void', required: true, description: 'Week selection callback' },
  value: { type: 'Date', description: 'Currently selected date' },
  strings: { type: 'ISelectWeekStrings', description: 'Localized strings', interfaceDefinition: SELECT_WEEK_STRINGS_DEF },
  locale: { type: 'string | Locale', description: 'Locale used to format the selected week' },
  timeZone: { type: 'string', description: 'IANA time-zone used to display the selected week' },
  firstDayOfWeek: { type: '0 | 1 | 2 | 3 | 4 | 5 | 6', description: 'First weekday (0=Sunday). Defaults to the locale preference' },
});

export const selectTimeProps = defineProps<ISelectTimeProps>({
  onSelected: { type: '(time: Date) => void', required: true, description: 'Callback invoked when a time is selected' },
  value: { type: 'Date', description: 'Currently selected time value' },
  placeholder: { type: 'string', description: 'Placeholder text when no time is selected', defaultValue: '"Select a time"' },
  hourCycle: { type: "'h11' | 'h12' | 'h23' | 'h24'", description: '12-hour or 24-hour format. Defaults to locale preference' },
  showSeconds: { type: 'boolean', description: 'Show seconds in time labels', defaultValue: 'false' },
  startHour: { type: 'number (0–23)', description: 'Start hour (inclusive) for the time range', defaultValue: '0' },
  endHour: { type: 'number (1–24)', description: 'End hour (exclusive) for the time range', defaultValue: '24' },
  increment: { type: 'number', description: 'Time increment in minutes', defaultValue: '30' },
  dateAnchor: { type: 'Date', description: 'Date anchor for generating time options' },
});

export const selectViewProps = defineProps<SelectViewProps>({
  onChange: { type: '(value: string) => void', required: true, description: 'View change callback' },
  defaultKey: { type: 'string', description: 'Default selected key' },
  label: { type: 'string', description: 'Label text' },
  minWidth: { type: 'number | string', description: 'Minimum width of the button menu' },
  styles: { type: 'React.CSSProperties', description: 'Custom inline styles for the button menu' },
  options: { type: 'IButtonMenuOption[]', required: true, description: 'View options', interfaceDefinition: BUTTON_MENU_OPTION_DEF },
});

export const iconButtonProps = defineProps<IconButtonProps>({
  icon: { type: 'React.ReactElement', required: true, description: 'Button icon element' },
  hoverIcon: { type: 'React.ReactElement', description: 'Icon shown on hover' },
  imageSrc: { type: 'string', description: 'Image source URL' },
  width: { type: 'number | string', description: 'Button width' },
  height: { type: 'number | string', description: 'Button height' },
  color: { type: 'string', description: 'Icon color' },
  hoverColor: { type: 'string', description: 'Icon hover color' },
  onClick: { type: 'React.MouseEventHandler<HTMLButtonElement>', description: 'Click handler' },
  enabled: { type: 'boolean', description: 'Enable/disable button' },
  ariaLabel: { type: 'string', description: 'Accessible label for the button. Required for icon-only buttons (WCAG 4.1.2)' },
});

export const itemPickerProps = defineProps<IItemPickerProps>({
  options: { type: 'IItemPickerOption[]', required: true, description: 'Available options', interfaceDefinition: ITEM_PICKER_OPTION_DEF },
  selectedOptions: { type: 'IItemPickerOption[]', description: 'Currently selected options', interfaceDefinition: ITEM_PICKER_OPTION_DEF },
  onSelectionChange: { type: '(selectedOptions: IItemPickerOption[]) => void', description: 'Selection change callback', interfaceDefinition: ITEM_PICKER_OPTION_DEF },
  onSearchChange: { type: '(searchValue: string) => void', description: 'Search input change callback' },
  onLoadMore: { type: '() => void', description: 'Load more items callback' },
  pagingInfo: { type: 'IItemPickerPagingInfo', description: 'Paging state', interfaceDefinition: ITEM_PICKER_PAGING_DEF },
  placeholder: { type: 'string', description: 'Placeholder text' },
  ariaLabel: { type: 'string', description: 'Accessible name of the search input' },
  disabled: { type: 'boolean', description: 'Disable picker' },
  maxSelectedOptions: { type: 'number', description: 'Max selectable items' },
  width: { type: 'string | number', description: 'Picker width' },
  className: { type: 'string', description: 'CSS class name' },
  noResultsMessage: { type: 'string', description: 'No results text' },
  searchDebounceMs: { type: 'number', description: 'Search debounce delay (ms)' },
  tree: { type: 'boolean', description: 'Render the dropdown as a tree (auto-enabled when any option declares children). Tree mode is single-select.' },
  defaultExpandedValues: { type: 'string[]', description: 'Node values expanded on first render (uncontrolled)' },
  expandedValues: { type: 'string[]', description: 'Expanded node values (controlled)' },
  onExpandedChange: { type: '(expandedValues: string[]) => void', description: 'Expand/collapse callback' },
  treeIndentSize: { type: 'number', description: 'Indentation per tree level in pixels. Default: 20' },
  selectBranchNodes: { type: 'boolean', description: 'Allow selecting nodes that have children. Default: true' },
  expandNodeLabel: { type: 'string', description: 'aria-label for the expand action' },
  collapseNodeLabel: { type: 'string', description: 'aria-label for the collapse action' },
});

/* ═══════════════════════════════════════════════
 * Typography — TypographyShowcase
 * ═══════════════════════════════════════════════ */

export const typographyControlProps = defineProps<ITypographyControlProps>({
  fontSize: { type: '"xs" | "s" | "m" | "l" | "xl" | "xxl" | string', description: 'Font size preset or custom value' },
  fontFamily: { type: 'string', description: 'CSS font-family — supports Brand Center fonts via useBrandCenterFonts hook' },
  fontWeight: { type: '"regular" | "semibold" | "bold"', description: 'Font weight' },
  as: { type: '"h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "pre" | "b" | "em" | "i" | "strong"', description: 'HTML element to render as' },
  numberOfLines: { type: 'number', description: 'Clamp text to N lines' },
  color: { type: 'string', description: 'Text color' },
  block: { type: 'boolean', description: 'Display as block element' },
  truncate: { type: 'boolean', description: 'Truncate overflowing text' },
  wrap: { type: 'boolean', description: 'Allow text wrapping' },
  padding: { type: '"xs" | "s" | "m" | "l" | "xl" | "xxl" | string', description: 'Padding preset or custom value' },
  margin: { type: '"xs" | "s" | "m" | "l" | "xl" | "xxl" | string', description: 'Margin preset or custom value' },
  className: { type: 'string', description: 'CSS class name' },
  style: { type: 'React.CSSProperties', description: 'Inline styles' },
  children: { type: 'React.ReactNode', required: true, description: 'Text content' },
});

export const renderLabelProps = defineProps<IRenderLabelProps>({
  label: { type: 'string', required: true, description: 'Label text' },
  icon: { type: 'string | JSX.Element', description: 'Leading icon' },
  isRequired: { type: 'boolean', description: 'Show required indicator' },
});

/* ═══════════════════════════════════════════════
 * Media — MediaShowcase
 * ═══════════════════════════════════════════════ */

export const videoPlayerProps = defineProps<IVideoPlayerProps>({
  url: { type: 'string | string[] | MediaStream', required: true, description: 'Video URL or media stream' },
  playing: { type: 'boolean', description: 'Auto-play state' },
  loop: { type: 'boolean', description: 'Loop playback' },
  controls: { type: 'boolean', description: 'Show player controls' },
  volume: { type: 'number', description: 'Volume level (0 to 1)' },
  muted: { type: 'boolean', description: 'Mute audio' },
  playbackRate: { type: 'number', description: 'Playback speed multiplier' },
  width: { type: 'string | number', description: 'Player width' },
  height: { type: 'string | number', description: 'Player height' },
  light: { type: 'boolean | string', description: 'Light mode (thumbnail)' },
  pip: { type: 'boolean', description: 'Picture-in-picture mode' },
  onReady: { type: '(player: any) => void', description: 'Player ready callback' },
  onPlay: { type: '() => void', description: 'Play event callback' },
  onPause: { type: '() => void', description: 'Pause event callback' },
  onEnded: { type: '() => void', description: 'Ended event callback' },
  onError: { type: '(error: any) => void', description: 'Error event callback' },
  onProgress: { type: '(state: { played: number; loaded: number }) => void', description: 'Progress event callback' },
  onDuration: { type: '(duration: number) => void', description: 'Duration detected callback' },
});

export const maplibreWorldMapProps = defineProps<MaplibreWorldMapProps>({
  data: { type: 'data[]', required: true, description: 'Map marker data array', interfaceDefinition: MAP_DATA_DEF },
  onClick: { type: '(c: data) => void', description: 'Marker click callback' },
  mapStyleUrl: { type: 'string', description: 'Map style URL' },
  style: { type: 'React.CSSProperties', description: 'Inline styles' },
  fitPadding: { type: 'number', description: 'Padding when fitting bounds' },
  camera: { type: 'MapCameraOptions', description: 'Initial pitch, bearing, and drag-rotation behavior' },
  locationSearch: { type: 'MapLocationSearchOptions', description: 'Async location search callback, placeholder, zoom, and optional search-result camera' },
  title: { type: 'string | React.ReactNode', description: 'Map title' },
  description: { type: 'string | React.ReactNode', description: 'Map description' },
  className: { type: 'string', description: 'CSS class name' },
  renderToolTip: { type: '(c: data) => React.ReactNode', description: 'Custom tooltip renderer' },
  renderMarker: { type: '(c: data) => React.ReactNode', description: 'Custom marker renderer' },
});

/* ═══════════════════════════════════════════════
 * LocationPicker — LocationPickerShowcase
 * ═══════════════════════════════════════════════ */

export const locationPickerProps = defineProps<ILocationPickerProps>({
  value: { type: 'ILocationPickerValue', description: 'Controlled value with coordinates, address and zoom' },
  defaultValue: { type: 'ILocationPickerValue', description: 'Initial value for uncontrolled usage' },
  onChange: { type: '(value: ILocationPickerValue | undefined) => void', description: 'Called with the committed value, or undefined when cleared' },
  onDraftChange: { type: '(value: ILocationPickerValue | undefined) => void', description: 'Called on every draft change before the user confirms' },
  geocoder: { type: 'ILocationGeocoder', description: 'Enables the search box and reverse geocoding' },
  label: { type: 'string', description: 'Field label rendered above the trigger' },
  required: { type: 'boolean', description: 'Appends * to the label and marks the field required' },
  disabled: { type: 'boolean', description: 'Disables the trigger and map interactions' },
  placeholder: { type: 'string', description: 'Trigger text when nothing is selected' },
  mapStyleUrl: { type: 'string', description: 'MapLibre style URL' },
  initialCenter: { type: 'LocationCoordinates', description: 'Map center before anything is picked' },
  initialZoom: { type: 'number', description: 'Map zoom before anything is picked' },
  selectionZoom: { type: 'number', description: 'Zoom applied when a location is picked' },
  mapHeight: { type: 'number | string', description: 'Height of the map inside the popover' },
  popoverWidth: { type: 'number | string', description: 'Width of the popover surface; defaults to the trigger width' },
  searchDebounceMs: { type: 'number', description: 'Delay in milliseconds before typed place/address searches run', defaultValue: '300' },
  showCoordinates: { type: 'boolean', description: 'Shows the coordinate readout under the map' },
  showAddress: { type: 'boolean', description: 'Shows the resolved address under the map' },
  allowClear: { type: 'boolean', description: 'Renders a clear action on the trigger' },
  onError: { type: '(error: Error) => void', description: 'Called when geocoding fails' },
  renderValue: { type: '(value: ILocationPickerValue | undefined) => React.ReactNode', description: 'Custom trigger content' },
  className: { type: 'string', description: 'CSS class name' },
  style: { type: 'React.CSSProperties', description: 'Inline styles for the outer container' },
});

/* ═══════════════════════════════════════════════
 * Feedback — FeedbackShowcase
 * ═══════════════════════════════════════════════ */

export const renderSpinnerProps = defineProps<IRenderSpinnerProps>({
  size: { type: '"extra-tiny" | "tiny" | "extra-small" | "small" | "medium" | "large" | "extra-large" | "huge"', required: true, description: 'Spinner size' },
  label: { type: 'string', description: 'Spinner label text' },
  labelPosition: { type: '"above" | "below" | "before" | "after"', description: 'Label position' },
  style: { type: 'React.CSSProperties', description: 'Inline styles' },
  className: { type: 'string', description: 'CSS class name' },
});

export const showMessageProps = defineProps<IShowMessageProps>({
  messageType: { type: 'EMessageType', required: true, description: 'Message severity type' },
  message: { type: 'string | React.ReactNode', required: true, description: 'Message content' },
  children: { type: 'React.ReactNode', description: 'Additional content' },
});

export const showErrorProps = defineProps<IErrorDisplayProps>({
  title: { type: 'string', description: 'Error title' },
  message: { type: 'string', required: true, description: 'Error message text' },
});

/* ═══════════════════════════════════════════════
 * Navigation — NavigationShowcase
 * ═══════════════════════════════════════════════ */

const MEGA_MENU_LINK_ITEM_DEF: IInterfaceDefinition = {
  name: 'IMegaMenuLinkItem',
  properties: [
    { name: 'key', type: 'string', required: true, description: 'Unique link identifier used for selection and callbacks.' },
    { name: 'text', type: 'React.ReactNode', description: 'Primary link label.' },
    { name: 'description', type: 'React.ReactNode', description: 'Secondary text displayed below the label.' },
    { name: 'icon', type: 'React.ReactElement', description: 'Icon rendered before the link content.' },
    { name: 'badge', type: 'React.ReactNode', description: 'Badge or custom trailing content.' },
    { name: 'href', type: 'string', description: 'Navigation target. If omitted, the item renders as a button.' },
    { name: 'disabled', type: 'boolean', description: 'Disable selection for this link.' },
    { name: 'content', type: 'React.ReactNode', description: 'Completely custom body for the link row.' },
    { name: 'items', type: 'IMegaMenuLinkItem[]', description: 'Nested link rows rendered under this link.' },
    { name: 'onClick', type: '(item, event) => void', description: 'Per-link click callback.' },
  ],
};

const MEGA_MENU_SECTION_DEF: IInterfaceDefinition = {
  name: 'IMegaMenuSection',
  properties: [
    { name: 'key', type: 'string', required: true, description: 'Unique section identifier.' },
    { name: 'title', type: 'React.ReactNode', description: 'Section heading.' },
    { name: 'description', type: 'React.ReactNode', description: 'Section helper text.' },
    { name: 'content', type: 'React.ReactNode', description: 'Custom content rendered before the section items.' },
    { name: 'footer', type: 'React.ReactNode', description: 'Custom footer rendered after the section items.' },
    { name: 'items', type: 'IMegaMenuLinkItem[]', description: 'Links rendered in this section.', interfaceDefinition: MEGA_MENU_LINK_ITEM_DEF },
  ],
};

const MEGA_MENU_ITEM_DEF: IInterfaceDefinition = {
  name: 'IMegaMenuItem',
  properties: [
    { name: 'key', type: 'string', required: true, description: 'Unique top-level menu item identifier.' },
    { name: 'text', type: 'React.ReactNode', description: 'Top-level trigger label.' },
    { name: 'description', type: 'React.ReactNode', description: 'Optional description used by custom renderers.' },
    { name: 'icon', type: 'React.ReactElement', description: 'Icon rendered in the top-level trigger.' },
    { name: 'badge', type: 'React.ReactNode', description: 'Badge or custom trailing trigger content.' },
    { name: 'href', type: 'string', description: 'Leaf navigation target. Items with panels ignore direct href rendering.' },
    { name: 'visible', type: 'boolean', description: 'Set false to remove the item from desktop, overflow, and mobile menus.' },
    { name: 'panel', type: 'React.ReactNode', description: 'Fully custom panel content.' },
    { name: 'panelFooter', type: 'React.ReactNode', description: 'Footer shown below panel, featured, sections, or items.' },
    { name: 'featuredContent', type: 'React.ReactNode', description: 'Highlighted content shown above sections and links.' },
    { name: 'items', type: 'IMegaMenuLinkItem[]', description: 'Unsectioned panel links.', interfaceDefinition: MEGA_MENU_LINK_ITEM_DEF },
    { name: 'sections', type: 'IMegaMenuSection[]', description: 'Column-style panel sections.', interfaceDefinition: MEGA_MENU_SECTION_DEF },
    { name: 'overflowPriority', type: 'number', description: 'Priority used by Fluent Overflow. Higher priority stays visible longer.' },
    { name: 'onClick', type: '(item, event) => void', description: 'Per-item click callback for leaf top-level items.' },
  ],
};

export const siteMegaMenuProps = defineProps<ISiteMegaMenuProps>({
  context: { type: 'BaseComponentContext', description: 'SPFx context. Defaults to the SPFxControlsProvider context; without either, an informational message is rendered instead of loading tenant data.' },
  currentHref: { type: 'string', description: 'Absolute URL of the current page (breadcrumb, selection, relative links). Defaults to window.location.href.' },
  title: { type: 'string', description: 'Page title shown in the breadcrumb. Defaults to the current web title.' },
  theme: { type: 'Theme', description: 'Explicit Fluent UI 9 theme. Defaults to the SPFxControlsProvider theme, then the SharePoint default theme.' },
  locale: { type: 'string', description: 'Explicit locale override for control strings. Defaults to the host culture (page context).' },
  configurationEditorsGroupIds: { type: 'string[] | string', description: 'Groups allowed to edit the menu. Accepts the property-panel string form ("id1, id2"); values are trimmed, de-duplicated and empty entries dropped.' },
  scope: { type: "SiteMegaMenuScope", defaultValue: "'tenant'", description: "Configuration persistence scope: 'tenant' (App Catalog library, shared by every site), 'site' (current site library, shared by the site) or 'local' (per component instance file in the current site library). Defaults to 'tenant'." },
  configurationId: { type: 'string', description: 'Mandatory when scope is "local". Combined with the manifest component ID to resolve sharePointMegaMenu-{componentId}-{configurationId}.json. Must be a safe filename segment; a missing or invalid value renders a localized error without any storage requests.' },
  showUser: { type: 'boolean', defaultValue: 'false', description: "Shows the signed-in user's avatar at the end of the bar. Selecting it opens the account popup." },
});

export const megaMenuProps = defineProps<IMegaMenuProps>({
  items: { type: 'IMegaMenuItem[]', required: true, description: 'Top-level menu items. Each item can be a leaf link, sectioned panel, custom panel, or render-hook target.', interfaceDefinition: MEGA_MENU_ITEM_DEF },
  brand: { type: 'React.ReactNode', description: 'Leading brand, logo, app name, or custom header content.' },
  actions: { type: 'React.ReactNode', description: 'Trailing desktop actions and mobile drawer actions.' },
  selectedKey: { type: 'string', description: 'Controlled selected item or link key.' },
  defaultSelectedKey: { type: 'string', description: 'Initial selected item or link key for uncontrolled usage.' },
  onItemSelect: { type: '(item, event) => void', description: 'Called when a top-level leaf item is selected.' },
  onLinkSelect: { type: '(item, parentItem, event) => void', description: 'Called when a panel link is selected.' },
  className: { type: 'string', description: 'Additional CSS class for the root wrapper.' },
  styles: { type: 'React.CSSProperties | IMegaMenuStyles', description: 'Inline root styles or slot styles for root, desktopNav, mobileNav, panel, and drawer.' },
  ariaLabel: { type: 'string', description: 'Accessible label for the desktop navigation region.' },
  mobileMenuLabel: { type: 'string', description: 'Mobile menu button label. Defaults to localized strings.' },
  closeMobileMenuLabel: { type: 'string', description: 'Mobile drawer close button label. Defaults to localized strings.' },
  overflowMenuLabel: { type: 'string', description: 'Overflow menu button label. Defaults to localized strings.' },
  panelWidth: { type: 'React.CSSProperties["width"]', description: 'Desktop popover panel width.' },
  panelMaxHeight: { type: 'React.CSSProperties["maxHeight"]', description: 'Maximum panel height before scrolling.' },
  mobileBreakpoint: { type: 'number', description: 'Viewport width below which the mobile drawer layout is used.' },
  triggerAppearance: { type: '"primary" | "secondary" | "subtle" | "transparent" | "outline"', description: 'Fluent Button appearance for top-level triggers.' },
  triggerShape: { type: '"rounded" | "circular" | "square"', description: 'Fluent Button shape for top-level triggers.' },
  triggerSize: { type: '"small" | "medium" | "large"', description: 'Fluent Button size for top-level triggers.' },
  popoverProps: { type: 'Partial<PopoverProps>', description: 'Additional Fluent Popover props for desktop panel triggers.' },
  renderTrigger: { type: '(item, defaultRender, context) => React.ReactElement', description: 'Customize the top-level trigger while keeping the built-in behavior available.' },
  renderPanel: { type: '(item, defaultRender, context) => React.ReactNode', description: 'Customize or replace the desktop/mobile panel for a menu item.' },
  renderSection: { type: '(section, defaultRender, context) => React.ReactNode', description: 'Customize panel section rendering.' },
  renderLink: { type: '(item, defaultRender, context) => React.ReactNode', description: 'Customize individual panel links.' },
});

export const breadcrumbProps = defineProps<IBreadcrumbProps>({
  items: { type: 'IBreadcrumbItem[]', required: true, description: 'Breadcrumb items', interfaceDefinition: BREADCRUMB_ITEM_DEF },
  maxWidth: { type: 'number | string', description: 'Max width' },
  styles: { type: 'React.CSSProperties', description: 'Inline styles' },
  className: { type: 'string', description: 'CSS class name' },
  theme: { type: 'Theme', description: 'FluentUI theme' },
  size: { type: '"small" | "medium" | "large"', description: 'Breadcrumb size' },
  currentIndex: { type: 'number', description: 'Active breadcrumb index' },
});

export const buttonMenuProps = defineProps<IButtonMenuProps>({
  onSelected: { type: '(option: IButtonMenuOption) => void', required: true, description: 'Selection callback', interfaceDefinition: BUTTON_MENU_OPTION_DEF },
  value: { type: 'IButtonMenuOption', description: 'Currently selected value', interfaceDefinition: BUTTON_MENU_OPTION_DEF },
  label: { type: 'string', description: 'Field label rendered above the button' },
  buttonText: { type: 'string', description: 'Fixed button text. When provided, the button text stays fixed and no menu item remains selected.' },
  options: { type: 'IButtonMenuOption[]', required: true, description: 'Menu options', interfaceDefinition: BUTTON_MENU_OPTION_DEF },
  apparence: { type: '"primary" | "subtle" | "outline" | "transparent"', description: 'Button appearance' },
  shape: { type: '"circular" | "square"', description: 'Button shape' },
  size: { type: '"small" | "medium" | "large"', description: 'Menu button size' },
  styles: { type: 'React.CSSProperties | { root?: React.CSSProperties; menulist?: React.CSSProperties; menuitem?: React.CSSProperties }', description: 'If plain object, applies to root Field. Slot form supports root, menulist, and menuitem.' },
  theme: { type: 'Theme', description: 'FluentUI theme' },
});

export const customControlBarProps = defineProps<ICustomControlBarProps>({
  items: { type: 'IControlItem[]', required: true, description: 'Control bar items', interfaceDefinition: CONTROL_ITEM_DEF },
  selectedItemId: { type: 'string | undefined', required: true, description: 'Currently selected item ID' },
  onSelectedItem: { type: '(itemId: string) => void', required: true, description: 'Item selection callback' },
  renderControl: { type: '(item: IControlItem, isSelected: boolean, onClick: () => void) => JSX.Element', required: true, description: 'Custom control renderer' },
});

export const genericOverFlowMenuProps = definePropsUntyped({
  items: { type: 'T[]', required: true, description: 'Items to display' },
  renderItem: { type: '(item: T) => React.ReactNode', required: true, description: 'Item renderer' },
  keyExtractor: { type: '(item: T) => string', required: true, description: 'Unique key extractor' },
});

export const listToolbarProps = defineProps<IListToolbarProps>({
  items: { type: 'IToolbarItem[]', required: true, description: 'Toolbar items', interfaceDefinition: TOOLBAR_ITEM_DEF },
  farItems: { type: 'IToolbarItem[]', description: 'Far-side toolbar items', interfaceDefinition: TOOLBAR_ITEM_DEF },
  isLoading: { type: 'boolean', description: 'Show loading indicator' },
  ariaLabel: { type: 'string', description: 'Accessibility label' },
  totalCount: { type: 'number', description: 'Total item count display' },
  className: { type: 'string', description: 'CSS class name' },
  showGroupDividers: { type: 'boolean', description: 'Show group dividers' },
  theme: { type: 'Theme', description: 'FluentUI theme' },
  context: { type: 'any', description: 'Additional context' },
});

const NAV_ITEM_DEF: IInterfaceDefinition = {
  name: 'INavItem',
  properties: [
    { name: 'key', type: 'string', required: true, description: 'Unique identifier for this item' },
    { name: 'name', type: 'string', required: true, description: 'Display label' },
    { name: 'icon', type: 'React.ReactElement', description: 'FluentUI icon rendered before the label' },
    { name: 'href', type: 'string', description: 'Navigation target — passed to onNavigate callback' },
    { name: 'disabled', type: 'boolean', description: 'Disabled state' },
    { name: 'isSectionHeader', type: 'boolean', description: 'Render as NavSectionHeader with flat children' },
    { name: 'children', type: 'Array<INavItem> (recursive)', description: 'Nested items use this same INavItem shape and render as collapsible sub-items (1 level)' },
  ],
};

const NAV_APP_ITEM_DEF: IInterfaceDefinition = {
  name: 'INavAppItem',
  properties: [
    { name: 'name', type: 'string', required: true, description: 'Display name for the app' },
    { name: 'icon', type: 'React.ReactElement', description: 'Icon rendered before the name' },
    { name: 'href', type: 'string', description: 'When provided, renders clickable AppItem; otherwise AppItemStatic' },
  ],
};

export const navigationProps = defineProps<INavigationProps>({
  items: { type: 'INavItem[]', required: true, description: 'Data-driven navigation items', interfaceDefinition: NAV_ITEM_DEF },
  open: { type: 'boolean', defaultValue: 'true', description: 'NavDrawer open state' },
  defaultOpen: { type: 'boolean', description: 'Default open state — uncontrolled' },
  drawerType: { type: '"inline" | "overlay"', defaultValue: '"inline"', description: 'Drawer type — inline or overlay' },
  size: { type: '"small" | "medium" | "large" | "full"', defaultValue: '"small"', description: 'Drawer size' },
  appItem: { type: 'INavAppItem', description: 'App identity at top of NavDrawer body', interfaceDefinition: NAV_APP_ITEM_DEF },
  header: { type: 'React.ReactNode', description: 'Content inside NavDrawerHeader — typically a Hamburger' },
  footer: { type: 'React.ReactNode', description: 'Content inside NavDrawerFooter' },
  selectedKey: { type: 'string', description: 'Controlled selected item key' },
  defaultSelectedKey: { type: 'string', description: 'Default selected item key (uncontrolled)' },
  selectedCategoryKey: { type: 'string', description: 'Controlled selected category key' },
  onNavigate: { type: '(key: string, href?: string) => void', description: 'Callback when an item is selected — wire to React Router navigate()' },
  multiple: { type: 'boolean', defaultValue: 'true', description: 'Allow multiple open categories' },
  density: { type: '"small" | "medium"', defaultValue: '"medium"', description: 'Vertical density of the nav' },
  defaultOpenCategories: { type: 'string[]', description: 'Category keys open by default (uncontrolled)' },
  openCategories: { type: 'string[]', description: 'Controlled open categories' },
  onCategoryToggle: { type: '(categoryKey: string) => void', description: 'Callback when a category is toggled' },
  className: { type: 'string', description: 'Additional CSS class' },
  style: { type: 'React.CSSProperties', description: 'Inline styles' },
});

/* ═══════════════════════════════════════════════
 * Overlay — OverlayShowcase
 * ═══════════════════════════════════════════════ */

export const renderDialogProps = defineProps<IRenderDialogProps>({
  isOpen: { type: 'boolean', required: true, description: 'Dialog open state' },
  dialogTitle: { type: 'string | React.ReactNode', description: 'Dialog title' },
  dialogActions: { type: 'JSX.Element', description: 'Dialog footer actions' },
  onDismiss: { type: '(open?: boolean) => void', description: 'Dismiss callback' },
  minWidth: { type: 'number | string', description: 'Minimum width' },
  maxWidth: { type: 'number | string', description: 'Maximum width' },
  minHeight: { type: 'number | string', description: 'Minimum height' },
  maxHeight: { type: 'number | string', description: 'Maximum height' },
  className: { type: 'string', description: 'CSS class name' },
  children: { type: 'React.ReactNode', required: true, description: 'Dialog body content' },
});

export const renderDrawerProps = defineProps<IRenderDrawerProps>({
  isOpen: { type: 'boolean', required: true, description: 'Drawer open state' },
  onOpenChange: { type: '(open: boolean) => void', description: 'Open state change callback' },
  title: { type: 'string | React.ReactNode', description: 'Drawer title' },
  headerActions: { type: 'JSX.Element', description: 'Header action elements' },
  footerActions: { type: 'JSX.Element', description: 'Footer action elements' },
  size: { type: '"small" | "medium" | "large" | "full"', description: 'Drawer size' },
  separator: { type: 'boolean', description: 'Show section separators' },
  type: { type: '"overlay" | "inline"', description: 'Drawer type' },
  modalType: { type: '"modal" | "non-modal" | "alert"', description: 'Use non-modal to keep the page usable while an overlay drawer is open' },
  position: { type: '"start" | "end"', description: 'Drawer position' },
  style: { type: 'React.CSSProperties', description: 'Inline styles' },
  children: { type: 'React.ReactNode', required: true, description: 'Drawer body content' },
  classNameHeader: { type: 'string', description: 'Header CSS class' },
  classNameBody: { type: 'string', description: 'Body CSS class' },
  classNameFooter: { type: 'string', description: 'Footer CSS class' },
});

export const renderHeaderProps = defineProps<IRenderHeaderProps>({
  onDismiss: { type: '(open?: boolean) => void', required: true, description: 'Dismiss callback' },
  icon: { type: 'string | JSX.Element', description: 'Header icon' },
  title: { type: 'string | React.ReactNode', required: true, description: 'Header title' },
  description: { type: 'string | React.ReactNode', description: 'Header description' },
  showCloseButton: { type: 'boolean', description: 'Show close button' },
});

export const popupProps = defineProps<PopupProps>({
  anchorPoint: { type: '{ left: number; top: number }', required: true, description: 'Popup anchor position' },
  isOpen: { type: 'boolean', required: true, description: 'Popup open state' },
  onClose: { type: '() => void', required: true, description: 'Close callback' },
  excludeRefs: { type: 'React.RefObject<HTMLElement>[]', description: 'Refs excluded from outside-click detection' },
  children: { type: 'React.ReactNode', required: true, description: 'Popup content' },
  theme: { type: 'Theme', description: 'FluentUI theme' },
  className: { type: 'string', description: 'CSS class name applied to the popup Card container' },
  styles: { type: 'React.CSSProperties', description: 'Inline styles merged into the popup Card container' },
});

export const fluentUIProviderProps = defineProps<IFluentUIProviderProps>({
  theme: { type: 'Theme', required: true, description: 'Fluent UI v9 theme passed to the underlying FluentProvider' },
  applicationName: { type: 'string', required: true, description: 'ID prefix applied through IdPrefixProvider to keep generated IDs scoped to your app' },
  targetDocument: { type: 'Document', description: 'Document where Fluent UI styles are injected. Useful for iframes, popups, and SPFx host documents.' },
  applyStylesToPortals: { type: 'boolean', description: 'Copies the provider root class-based styling to Fluent UI portal mount nodes. Theme context still flows through portals either way.', defaultValue: 'true' },
  className: { type: 'string', description: 'CSS class applied to the FluentProvider root, useful for provider-level CSS variables and custom class-based styling.' },
  styles: { type: 'React.CSSProperties', description: 'Inline styles passed to the FluentProvider root element' },
  children: { type: 'React.ReactNode', required: true, description: 'Application content wrapped by the provider' },
});

/* ═══════════════════════════════════════════════
 * Providers — SPFxControlsProvider
 * ═══════════════════════════════════════════════ */

export const spfxControlsProviderProps = definePropsUntyped({
  context: { type: 'BaseComponentContext', required: true, description: 'Native SPFx context from the web part, extension, or customizer.' },
  theme: { type: 'Theme', description: 'Optional Fluent UI 9 override. SharePoint theme is detected automatically when omitted.' },
  applicationName: { type: 'string', description: 'Fluent UI generated-ID prefix. Defaults to the SPFx component manifest ID.' },
  applyStylesToPortals: { type: 'boolean', description: 'Apply Fluent styles to dialogs, drawers, and popups.', defaultValue: 'true' },
  children: { type: 'React.ReactNode', required: true, description: 'Web-part content wrapped by the provider.' },
});

/* ═══════════════════════════════════════════════
 * Providers — LocalizationProvider
 * ═══════════════════════════════════════════════ */

const LOCALIZATION_PROVIDER_DEF: IInterfaceDefinition = {
  name: 'ILocalizationProvider',
  properties: [
    { name: 'locale', type: 'string', required: true, description: 'Current locale code.' },
    { name: 'isRtl', type: 'boolean', required: true, description: 'Whether the current locale is right-to-left.' },
    { name: 'getStrings', type: '() => ILibraryStrings', required: true, description: 'Get all strings for the current locale.' },
    { name: 'getComponentStrings', type: '<K extends keyof ILibraryStrings>(namespace: K) => ILibraryStrings[K]', required: true, description: 'Get strings for a specific component namespace.' },
    { name: 'loadBundle', type: '(locale: string) => Promise<void>', required: true, description: 'Load a language bundle.' },
    { name: 'setOverrides', type: '(overrides: Partial<ILibraryStrings>) => void', required: true, description: 'Register custom string overrides.' },
    { name: 'setLocale', type: '(locale: string) => Promise<void>', required: true, description: 'Change the active locale.' },
  ],
};

export const localizationProviderProps = defineProps<ILocalizationProviderProps>({
  provider: { type: 'ILocalizationProvider', description: 'Optional custom localization provider. If not supplied, a DefaultLocalizationProvider is created automatically.', interfaceDefinition: LOCALIZATION_PROVIDER_DEF },
  locale: { type: 'string', description: 'Initial locale code (e.g. "en", "pt", "pt-BR"). Auto-detects from SPFx culture, navigator.language, or "en" fallback.' },
  overrides: { type: 'Partial<ILibraryStrings>', description: 'String overrides — highest priority in the merge chain. Useful for per-page or per-component string customizations.' },
  children: { type: 'React.ReactNode', required: true, description: 'Child components' },
});

/* ═══════════════════════════════════════════════
 * Layout — LayoutShowcase
 * ═══════════════════════════════════════════════ */

export const layoutProps = defineProps<ILayoutProps>({
  maxWith: { type: 'string', description: 'Maximum layout width' },
  area: { type: 'string', description: 'Grid area name' },
  columns: { type: 'string', description: 'Grid column template' },
  rows: { type: 'string', description: 'Grid row template' },
  className: { type: 'string', description: 'CSS class name' },
  layoutConfig: { type: 'ILayoutConfig', description: 'Complete layout configuration', interfaceDefinition: LAYOUT_CONFIG_DEF },
  children: { type: 'React.ReactNode', description: 'Layout children' },
});

export const stackV2Props = defineProps<IStackProps>({
  direction: { type: '"horizontal" | "vertical"', description: 'Stack direction', defaultValue: '"vertical"' },
  justifyContent: { type: 'React.CSSProperties["justifyContent"]', description: 'Main-axis alignment' },
  alignItems: { type: 'React.CSSProperties["alignItems"]', description: 'Cross-axis alignment' },
  gap: { type: '"xs" | "s" | "m" | "l" | "xl" | "xxl" | string', description: 'Gap between children' },
  wrap: { type: 'boolean', description: 'Allow wrapping' },
  padding: { type: '"xs" | "s" | "m" | "l" | "xl" | "xxl" | string', description: 'Inner padding' },
  margin: { type: '"xs" | "s" | "m" | "l" | "xl" | "xxl" | string', description: 'Outer margin' },
  width: { type: 'React.CSSProperties["width"]', description: 'Stack width' },
  height: { type: 'React.CSSProperties["height"]', description: 'Stack height' },
  overflow: { type: 'React.CSSProperties["overflow"]', description: 'Overflow behavior' },
  background: { type: 'React.CSSProperties["backgroundColor"]', description: 'Background color' },
  className: { type: 'string', description: 'CSS class name' },
  style: { type: 'React.CSSProperties', description: 'Inline styles' },
  children: { type: 'React.ReactNode', required: true, description: 'Stack children' },
});

export const gridProps = defineProps<IGridProps>({
  cols: { type: 'number', description: 'Number of columns' },
  styles: { type: 'React.CSSProperties', description: 'Inline styles' },
  gridItemAutoFlow: { type: '"fit" | "fill"', description: 'Auto flow mode' },
  minItemWidth: { type: 'number', description: 'Minimum item width (px)' },
  enableInfiniteScroll: { type: 'boolean', description: 'Enable infinite scroll with custom scrollbar styling. Fires onScroll when 95% scrolled.' },
  onScroll: { type: '(event: React.UIEvent<HTMLDivElement>) => void', description: 'Scroll callback — fires when the user scrolls past 95% of content' },
  padding: { type: 'string | TPading | TPaddingBreakPoints', description: 'Inner padding' },
  margin: { type: 'string | TPading | TPaddingBreakPoints', description: 'Outer margin' },
  width: { type: 'string | number', description: 'Grid width' },
  height: { type: 'string | number', description: 'Grid height' },
  className: { type: 'string', description: 'CSS class name' },
});

export const centerProps = defineProps<ICenterProps>({
  padding: { type: 'string | TPading | TPaddingBreakPoints', description: 'Inner padding' },
  margin: { type: 'string | TPading | TPaddingBreakPoints', description: 'Outer margin' },
  width: { type: 'string | number', description: 'Container width' },
  height: { type: 'string | number', description: 'Container height' },
  background: { type: 'string', description: 'Background color' },
  className: { type: 'string', description: 'CSS class name' },
});

export const containerProps = defineProps<IContainerProps>({
  className: { type: 'string', description: 'CSS class name' },
  children: { type: 'React.ReactNode', description: 'Container children' },
  style: { type: 'React.CSSProperties', description: 'Inline styles' },
  alignItems: { type: '"flex-start" | "center" | "flex-end" | "stretch"', description: 'Cross-axis alignment', defaultValue: '"center"' },
  justifyContent: { type: '"flex-start" | "center" | "flex-end" | "space-between" | "space-around"', description: 'Main-axis alignment', defaultValue: '"center"' },
  flexDirection: { type: '"row" | "column"', description: 'Flex direction', defaultValue: '"row"' },
  centerContent: { type: 'boolean', description: 'Use Center component for centering', defaultValue: 'true' },
});

export const aspectRatioProps = defineProps<IAspectRatioProps>({
  ratio: { type: 'number', required: true, description: 'Aspect ratio (width/height)' },
  maxWidth: { type: 'number', description: 'Maximum width (px)' },
  padding: { type: 'string | TPading | TPaddingBreakPoints', description: 'Inner padding' },
  margin: { type: 'string | TPading | TPaddingBreakPoints', description: 'Outer margin' },
  className: { type: 'string', description: 'CSS class name' },
});

export const spaceProps = defineProps<ISpaceProps>({
  verticalSpacing: { type: 'string | TVerticalSpacing | TVerticalSpacingBreakPoints', description: 'Vertical spacing' },
  horizontalSpacing: { type: 'string | THorizontalSpacing | THorizontalSpacingBreakPoints', description: 'Horizontal spacing' },
});

export const carouselProps = defineProps<ICarouselProps>({
  items: { type: 'JSX.Element[]', required: true, description: 'Carousel slide elements' },
  numberItensToShow: { type: 'number', description: 'Number of visible items' },
  title: { type: 'string', description: 'Carousel title' },
  padding: { type: 'string | TPading | TPaddingBreakPoints', description: 'Inner padding' },
  margin: { type: 'string | TPading | TPaddingBreakPoints', description: 'Outer margin' },
  className: { type: 'string', description: 'CSS class name' },
});

export const splitPaneProps = defineProps<ISplitPaneProps>({
  direction: { type: '"horizontal" | "vertical"', description: 'Split direction: horizontal (left|right) or vertical (top|bottom)', defaultValue: '"horizontal"' },
  defaultSize: { type: 'string | number', description: 'Default size (px or %) of the primary pane', defaultValue: '"50%"' },
  minSize: { type: 'number', description: 'Minimum size in px for the primary pane', defaultValue: '100' },
  maxSize: { type: 'number', description: 'Maximum size in px for the primary pane', defaultValue: 'Infinity' },
  minSecondarySize: { type: 'number', description: 'Minimum size in px for the secondary pane', defaultValue: '100' },
  resizerSize: { type: 'number', description: 'Width of the resizer handle in px', defaultValue: '6' },
  resizable: { type: 'boolean', description: 'Whether the panes can be resized', defaultValue: 'true' },
  onResize: { type: '(size: number) => void', description: 'Callback fired while resizing' },
  onResizeEnd: { type: '(size: number) => void', description: 'Callback fired when resizing ends' },
  primaryContent: { type: 'React.ReactNode', required: true, description: 'Content for the primary (first) pane' },
  secondaryContent: { type: 'React.ReactNode', required: true, description: 'Content for the secondary (second) pane' },
  className: { type: 'string', description: 'CSS class name for the root element' },
  styles: { type: 'React.CSSProperties', description: 'Inline styles for the root element' },
});

export const appsProps: IPropertyDefinition[] = [
  ...defineProps<IAppsProps>({
    items: { type: 'IAppItem[]', required: true, description: 'User-curated apps. Consumers persist changes from the callback props.', interfaceDefinition: APP_ITEM_DEF },
    fixedItems: { type: 'IAppItem[]', description: 'Fixed apps rendered first. They are visible in the settings dialog but cannot be removed or reordered.', interfaceDefinition: APP_ITEM_DEF },
    layout: { type: 'AppsLayout', description: 'Initial display layout. Default: AppsLayout.Tiles.', interfaceDefinition: APPS_LAYOUT_DEF },
    showSettings: { type: 'boolean', description: 'Show the settings button that opens the manage-apps dialog. Default: true.' },
    showViewSelector: { type: 'boolean', description: 'Show the built-in tile/list selector. Default: true.' },
    onItemAdd: { type: '(item: IAppItem) => void', description: 'Called when the user adds a new app in the settings dialog.', interfaceDefinition: APP_ITEM_DEF },
    onItemEdit: { type: '(item: IAppItem) => void', description: 'Called when the user saves edits to an existing app.', interfaceDefinition: APP_ITEM_DEF },
    onItemDelete: { type: '(id: string) => void', description: 'Called with the removed app id.' },
    onItemsReorder: { type: '(items: IAppItem[]) => void', description: 'Called with the reordered user app array. Fixed apps are not included.', interfaceDefinition: APP_ITEM_DEF },
    onAppClick: { type: '(item: IAppItem) => void | boolean', description: 'Called when a tile or row is clicked. Return false to suppress default navigation.', interfaceDefinition: APP_ITEM_DEF },
    className: { type: 'string', description: 'Additional class names applied to the launcher root.' },
  }),
  {
    name: 'ref',
    type: 'React.Ref<IAppsHandle>',
    description: 'Optional forwarded ref for programmatic toolbar actions.',
    interfaceDefinition: APPS_HANDLE_DEF,
  },
];

export const dashboardProps = defineProps<IDashboardProps>({
  cards: { type: 'IDashboardCard[]', required: true, description: 'Dashboard cards', interfaceDefinition: DASHBOARD_CARD_DEF },
  theme: { type: 'Theme', description: 'Fluent UI theme' },
  containerWidth: { type: 'number', required: true, description: 'Container width (px)' },
  containerHeight: { type: 'string', description: 'Container height' },
  maxSpanRows: { type: 'number', description: 'Max row span per card' },
  enableDragAndDrop: { type: 'boolean', description: 'Enable drag-and-drop reordering' },
  enableCache: { type: 'boolean', description: 'Enable layout caching via IndexedDB' },
  enableSmartPacking: { type: 'boolean', description: 'Enable deterministic smart packing: cards receive explicit grid positions (row/column start + effective spans) from the pure packing engine. Viewport-induced reflows are derived and never persisted.', defaultValue: 'false' },
  cacheKeyPrefix: { type: 'string', description: 'Cache key prefix for order and card sizes' },
  showBackgroundColor: { type: 'boolean', description: 'Show the dashboard grid background color' },
  onCardsReorder: { type: '(cards: IDashboardCard[]) => void', description: 'Cards reorder callback' },
  onCardResize: { type: '(cardId: string, size: { spanCols: number; spanRows: number }) => void', description: 'Card resize callback' },
});

export const fieldCollectionDataProps = defineProps<IFieldCollectionDataProps>({
  fields: { type: 'IFieldCollectionDataField<T>[]', required: true, description: 'Schema that defines each editable field and its type, validation, and rendering.' },
  value: { type: 'T[]', description: 'Controlled collection value.' },
  defaultValue: { type: 'T[]', description: 'Initial collection used in uncontrolled mode.' },
  onChange: { type: '(items: T[]) => void', description: 'Called when the edited collection is saved.' },
  label: { type: 'string', description: 'Label displayed above the collection summary or inline editor.' },
  description: { type: 'string', description: 'Short description displayed above the control.' },
  panelHeader: { type: 'string', description: 'Drawer title.' },
  panelDescription: { type: 'string', description: 'Description displayed inside the drawer.' },
  presentation: { type: "'drawer' | 'inline'", description: 'Render the editor inside a drawer or directly in the page.', defaultValue: "'drawer'" },
  allowAdd: { type: 'boolean', description: 'Allow adding rows.', defaultValue: 'true' },
  allowDelete: { type: 'boolean', description: 'Allow deleting rows.', defaultValue: 'true' },
  allowDuplicate: { type: 'boolean', description: 'Allow duplicating rows.', defaultValue: 'true' },
  allowReorder: { type: 'boolean', description: 'Show a drag handle to reorder rows with pointer, touch, or keyboard.', defaultValue: 'false' },
  searchable: { type: 'boolean', description: 'Show collection search.', defaultValue: 'true' },
  pageSize: { type: 'number', description: 'Rows per page. Omit to show every row.' },
  createItem: { type: '() => Partial<T> | T', description: 'Factory for new rows.' },
  onBeforeSave: { type: '(items: T[]) => string | undefined | Promise<string | undefined>', description: 'Optional async collection-level save validation.' },
  renderSummary: { type: '(items: readonly T[]) => ReactNode', description: 'Custom summary rendered beside the manage action.' },
  disabled: { type: 'boolean', description: 'Disable collection editing.', defaultValue: 'false' },
});

export const fileTypeIconProps = defineProps<IFileTypeIconProps>({
  path: { type: 'string', description: 'File name, path, or URL. The icon is picked from its extension.' },
  extension: { type: 'string', description: 'File extension, with or without the leading dot. Takes precedence over path.' },
  iconName: { type: 'FileTypeIconName', description: 'Any of the 94 Fluent icons, for example folder, splist, sponews, or pbidashboard. Takes precedence over extension and path.' },
  size: { type: '16 | 20 | 24 | 32 | 40 | 48 | 64 | 96', description: 'Icon size in pixels.', defaultValue: '16' },
  baseUrl: { type: 'string', description: 'URL of the item-types folder, for self-hosting or sovereign clouds.', defaultValue: 'Fluent CDN' },
  alt: { type: 'string', description: 'Accessible text. Use "" when the file name is shown next to the icon.', defaultValue: 'Extension or icon name' },
  onClick: { type: 'MouseEventHandler<HTMLImageElement>', description: 'Click handler. Every other img attribute and event is also supported.' },
});

/* ═══════════════════════════════════════════════
 * KPI — KPIShowcase
 * ═══════════════════════════════════════════════ */

export const kpiCardProps = defineProps<IKpiCardProps>({
  dataCard: { type: 'IKpiCardData', required: true, description: 'KPI card data', interfaceDefinition: KPI_CARD_DATA_DEF },
});

export const kpisProps = defineProps<IKpisProps>({
  skeletonCount: { type: 'number', description: 'Number of skeleton items' },
  compact: { type: 'boolean', description: 'Compact display mode' },
});

/* ═══════════════════════════════════════════════
 * Dropzone — DropzoneShowcase
 * ═══════════════════════════════════════════════ */

export const dropzoneProps = defineProps<IDropzoneProps>({
  onDrop: { type: '(files: FileWithPath[]) => void', required: true, description: 'Called when valid files are dropped or selected' },
  onDropAny: { type: '(files: FileWithPath[], rejections: FileRejection[]) => void', description: 'Called when any files are dropped (accepted + rejected)' },
  onReject: { type: '(rejections: FileRejection[]) => void', description: 'Called when dropped files do not meet restrictions' },
  accept: { type: 'Accept | string[]', description: 'Accepted MIME types / extensions' },
  multiple: { type: 'boolean', description: 'Allow multiple files (default: true)' },
  maxSize: { type: 'number', description: 'Max file size in bytes (default: Infinity)' },
  maxFiles: { type: 'number', description: 'Max number of files per drop' },
  name: { type: 'string', description: 'Form control name' },
  disabled: { type: 'boolean', description: 'Disable the dropzone' },
  loading: { type: 'boolean', description: 'Show loading overlay' },
  openRef: { type: 'React.RefObject<(() => void) | undefined>', description: 'Ref to programmatically open file picker' },
  activateOnClick: { type: 'boolean', description: 'Open file dialog on click (default: true)' },
  activateOnDrag: { type: 'boolean', description: 'Enable drag-and-drop (default: true)' },
  activateOnKeyboard: { type: 'boolean', description: 'Space/Enter opens file dialog (default: true)' },
  appearance: { type: "'outline' | 'filled'", description: 'Visual appearance variant (default: outline)' },
  borderRadius: { type: 'string', description: 'Border radius of the dropzone' },
  enablePointerEvents: { type: 'boolean', description: 'Enable pointer events on inner content' },
  spinnerProps: { type: 'Partial<SpinnerProps>', description: 'Props for the Fluent UI Spinner' },
  inputProps: { type: 'React.InputHTMLAttributes<HTMLInputElement>', description: 'Props for the hidden input element' },
  children: { type: 'React.ReactNode', description: 'Dropzone inner content' },
});

/* ═══════════════════════════════════════════════
 * Spotlight — SpotlightShowcase
 * ═══════════════════════════════════════════════ */

const SPOTLIGHT_SEARCH_PROPS_DEF: IInterfaceDefinition = {
  name: 'ISpotlightSearchProps',
  properties: [
    { name: 'placeholder', type: 'string', description: 'Placeholder text for the search input.' },
    { name: 'size', type: "'small' | 'medium' | 'large'", description: 'Size of the search input. Default: large.' },
    { name: 'onKeyDown', type: '(event: React.KeyboardEvent<HTMLInputElement>) => void', description: 'Keyboard event handler.' },
    { name: 'onChange', type: '(value: string) => void', description: 'Change event handler.' },
    { name: 'className', type: 'string', description: 'Additional CSS class.' },
  ],
};

export const spotlightProps = defineProps<ISpotlightProps>({
  actions: { type: 'SpotlightActions[]', required: true, description: 'Array of flat or grouped action data' },
  shortcut: { type: "string | string[] | null", description: "Keyboard shortcut to open spotlight (default: 'mod+K')" },
  highlightQuery: { type: 'boolean', description: 'Highlight the search query in action labels (default: false)' },
  limit: { type: 'number', description: 'Maximum number of actions to display (default: Infinity)' },
  nothingFound: { type: 'React.ReactNode', description: 'Content displayed when no actions match the filter' },
  filter: { type: 'SpotlightFilterFunction', description: 'Custom filter function (default: labels → description/keywords priority)' },
  query: { type: 'string', description: 'Controlled search query' },
  onQueryChange: { type: '(query: string) => void', description: 'Called when search query changes' },
  clearQueryOnClose: { type: 'boolean', description: 'Clear search when spotlight closes (default: true)' },
  closeOnActionTrigger: { type: 'boolean', description: 'Close spotlight when an action is triggered (default: true)' },
  store: { type: 'SpotlightStore', description: 'Custom store for multiple instances (use createSpotlight())' },
  maxWidth: { type: 'number | string', description: 'Max width of the spotlight dialog (default: 600)' },
  yOffset: { type: 'number | string', description: 'Vertical offset from top of viewport (default: 80)' },
  maxHeight: { type: 'number | string', description: 'Max height of the actions list (default: 400)' },
  scrollable: { type: 'boolean', description: 'Whether the actions list is scrollable (default: true)' },
  searchProps: { type: 'ISpotlightSearchProps', description: 'Props passed to the internal SearchControl', interfaceDefinition: SPOTLIGHT_SEARCH_PROPS_DEF },
  disabled: { type: 'boolean', description: 'Disable the spotlight entirely' },
  forceOpened: { type: 'boolean', description: 'Force the spotlight to stay open (useful for testing)' },
  onSpotlightOpen: { type: '() => void', description: 'Called when spotlight opens' },
  onSpotlightClose: { type: '() => void', description: 'Called when spotlight closes' },
});

export const spotlightActionDataProps = defineProps<ISpotlightActionData>({
  id: { type: 'string', required: true, description: 'Unique identifier for action' },
  label: { type: 'string', description: 'Action label (used in filtering)' },
  description: { type: 'string', description: 'Action description (used in filtering)' },
  leftSection: { type: 'React.ReactNode', description: 'Icon or element on the left (e.g. icon)' },
  rightSection: { type: 'React.ReactNode', description: 'Element on the right (e.g. hotkey badge)' },
  onClick: { type: '(event) => void', description: 'Callback when the action is triggered' },
  keywords: { type: 'string | string[]', description: 'Hidden keywords for filtering (not displayed)' },
  group: { type: 'string', description: 'Group name for grouped display' },
  closeSpotlightOnTrigger: { type: 'boolean', description: 'Override whether clicking this action closes the spotlight' },
});

/* ═══════════════════════════════════════════════
 * Color Picker
 * ═══════════════════════════════════════════════ */

export const colorPickerSketchProps = defineProps<IColorPickerSketchProps>({
  color: { type: 'string | HsvaColor', description: 'Current color (hex string, CSS string, or HsvaColor)' },
  onChange: { type: '(result: ColorResult) => void', description: 'Called when the color changes' },
  width: { type: 'number', description: 'Width of the picker in px (default: 218)' },
  presetColors: { type: 'SwatchPresetColor[]', description: 'Preset swatch colors displayed below the picker' },
  editableDisable: { type: 'boolean', description: 'Disable the hex/rgb editable inputs (default: false)' },
  disableAlpha: { type: 'boolean', description: 'Disable the alpha slider/input (default: false)' },
});

export const colorPickerChromeProps = defineProps<IColorPickerChromeProps>({
  color: { type: 'string | HsvaColor', description: 'Current color' },
  onChange: { type: '(result: ColorResult) => void', description: 'Called when the color changes' },
  width: { type: 'number', description: 'Width (default: 225)' },
  showAlpha: { type: 'boolean', description: 'Show the alpha slider/input (default: true)' },
  showColorPreview: { type: 'boolean', description: 'Show the color-format toggle (default: true)' },
  showEditableInput: { type: 'boolean', description: 'Show the editable inputs (default: true)' },
  showEyeDropper: { type: 'boolean', description: 'Show the eye-dropper button (default: true)' },
  inputType: { type: 'ChromeInputType', description: 'Default input type (default: ChromeInputType.HEXA)' },
});

export const colorPickerColorfulProps = defineProps<IColorPickerColorfulProps>({
  color: { type: 'string | HsvaColor', description: 'Current color' },
  onChange: { type: '(result: ColorResult) => void', description: 'Called when the color changes' },
  disableAlpha: { type: 'boolean', description: 'Disable the alpha slider (default: false)' },
});

export const colorPickerWheelProps = defineProps<IColorPickerWheelProps>({
  color: { type: 'string | HsvaColor', description: 'Current color' },
  onChange: { type: '(result: ColorResult) => void', description: 'Called when the color changes' },
  width: { type: 'number', description: 'Width of the wheel (default: 200)' },
  height: { type: 'number', description: 'Height of the wheel (default: width)' },
  pointer: { type: 'React.ComponentType', description: 'Custom pointer element' },
});

export const colorPickerCircleProps = defineProps<IColorPickerCircleProps>({
  color: { type: 'string | HsvaColor', description: 'Current color' },
  onChange: { type: '(result: ColorResult) => void', description: 'Called when the color changes' },
  colors: { type: 'SwatchPresetColor[]', description: 'Preset swatch colors' },
  pointSize: { type: 'number', description: 'Size of each swatch circle (default: 28)' },
});

export const colorPickerCompactProps = defineProps<IColorPickerCompactProps>({
  color: { type: 'string | HsvaColor', description: 'Current color' },
  onChange: { type: '(result: ColorResult) => void', description: 'Called when the color changes' },
  colors: { type: 'SwatchPresetColor[]', description: 'Preset swatch colors' },
});

export const colorPickerBlockProps = defineProps<IColorPickerBlockProps>({
  color: { type: 'string | HsvaColor', description: 'Current color' },
  onChange: { type: '(result: ColorResult) => void', description: 'Called when the color changes' },
  width: { type: 'number', description: 'Width of the picker (default: 270)' },
  colors: { type: 'SwatchPresetColor[]', description: 'Preset swatch colors' },
  showTriangle: { type: 'boolean', description: 'Show the triangle pointer on the preview (default: true)' },
});

export const colorPickerSliderProps = defineProps<IColorPickerSliderProps>({
  color: { type: 'string | HsvaColor', description: 'Current color' },
  onChange: { type: '(result: ColorResult) => void', description: 'Called when the color changes' },
  pointer: { type: 'React.ComponentType', description: 'Custom pointer element' },
});

export const colorPickerThemeProps = defineProps<IColorPickerThemeProps>({
  color: { type: 'string | HsvaColor', description: 'Current color' },
  onChange: { type: '(result: ColorResult) => void', description: 'Called when the color changes' },
  groups: { type: 'ThemeColorGroup[]', description: 'Labelled groups of theme colors. Defaults to Fluent UI 9 Brand / Neutral / Status tokens.' },
  swatchSize: { type: 'number', description: 'Size of each swatch in px (default: 28)' },
});

/* ═══════════════════════════════════════════════
 * Skeleton — SkeletonShowcase
 * ═══════════════════════════════════════════════ */

export const blockquoteProps = defineProps<IBlockquoteProps>({
  icon: { type: 'React.ReactNode', description: 'Icon displayed at the top-left corner badge' },
  iconSize: { type: 'number', description: 'Icon container width & height in px (default 48)' },
  color: { type: "'brand' | 'subtle' | 'success' | 'warning' | 'danger' | 'info' | string", description: 'Semantic color preset or any CSS color' },
  radius: { type: "'small' | 'medium' | 'large' | 'xLarge' | string", description: 'End-side border radius (default medium)' },
  cite: { type: 'React.ReactNode', description: 'Citation / source reference shown below content' },
  className: { type: 'string', description: 'Additional CSS class for the root blockquote' },
  style: { type: 'React.CSSProperties', description: 'Inline style overrides' },
  children: { type: 'React.ReactNode', description: 'Content inside the blockquote' },
});

export const marqueeProps = defineProps<IMarqueeProps>({
  children: { type: 'React.ReactNode', required: true, description: 'Content to scroll' },
  orientation: { type: "'horizontal' | 'vertical'", description: "Scroll orientation (default 'horizontal')" },
  reverse: { type: 'boolean', description: 'Reverse the animation direction (default false)' },
  pauseOnHover: { type: 'boolean', description: 'Pause animation on hover (default false)' },
  repeat: { type: 'number', description: 'Number of times children are repeated for seamless looping (default 4)' },
  duration: { type: 'number', description: 'Full-cycle animation duration in ms (default 100 000)' },
  gap: { type: 'string', description: 'Gap between repeated groups — Fluent spacing token key or CSS value' },
  fadeEdges: { type: 'boolean', description: 'Show gradient fade on edges (default true)' },
  fadeEdgeColor: { type: 'string', description: 'Color of the fade gradient (any CSS color)' },
  fadeEdgeSize: { type: 'string', description: "Size of the fade gradient (default '5%')" },
  className: { type: 'string', description: 'Additional CSS class for the root element' },
  style: { type: 'React.CSSProperties', description: 'Inline style overrides' },
});

export const spoilerProps = defineProps<ISpoilerProps>({
  children: { type: 'React.ReactNode', required: true, description: 'Content that can be collapsed / expanded' },
  maxHeight: { type: 'number', description: 'Maximum visible height in px when collapsed (default 100)' },
  showLabel: { type: 'React.ReactNode', required: true, description: 'Label on the toggle button when content is collapsed' },
  hideLabel: { type: 'React.ReactNode', required: true, description: 'Label on the toggle button when content is expanded' },
  defaultExpanded: { type: 'boolean', description: 'Initial expanded state in uncontrolled mode (default false)' },
  expanded: { type: 'boolean', description: 'Controlled expanded state' },
  onExpandedChange: { type: '(expanded: boolean) => void', description: 'Called when expanded state changes' },
  transitionDuration: { type: 'number', description: 'Collapse/expand transition duration in ms (default 200)' },
  showAriaLabel: { type: 'string', description: 'Accessible label for the toggle when collapsed' },
  hideAriaLabel: { type: 'string', description: 'Accessible label for the toggle when expanded' },
  controlRef: { type: 'React.Ref<HTMLButtonElement>', description: 'Ref forwarded to the toggle button' },
  className: { type: 'string', description: 'Additional CSS class for the root element' },
  style: { type: 'React.CSSProperties', description: 'Inline style overrides' },
});

export const accordionProps = defineProps<IAccordionProps>({
  children: { type: 'React.ReactNode', description: 'AccordionItem elements' },
  allowMultipleExpanded: { type: 'boolean', description: 'Keep other items expanded when a new one is expanded', defaultValue: 'false' },
  allowZeroExpanded: { type: 'boolean', description: 'Allow collapsing the last remaining expanded item', defaultValue: 'false' },
  preExpanded: { type: 'AccordionUuid[]', description: 'Uuids of the items expanded on mount', defaultValue: '[]' },
  onChange: { type: '(expandedUuids: string[]) => void', description: 'Called with the uuids of the currently expanded items' },
  appearance: { type: "'card' | 'subtle'", description: 'Visual treatment', defaultValue: 'card' },
  size: { type: "'small' | 'medium' | 'large'", description: 'Density of headers and panels', defaultValue: 'medium' },
  disabled: { type: 'boolean', description: 'Disables every item in the accordion' },
  className: { type: 'string', description: 'Additional CSS class applied to the root element' },
  style: { type: 'React.CSSProperties', description: 'Inline style overrides applied to the root element' },
});

export const accordionItemProps = defineProps<IAccordionItemProps>({
  children: { type: 'React.ReactNode', description: 'Heading and panel of the item' },
  uuid: { type: 'string | number', description: 'Stable identifier reported through onChange. Generated when omitted.' },
  dangerouslySetExpanded: { type: 'boolean', description: 'Forces the expanded state from the outside. Overrides the accordion state.' },
  disabled: { type: 'boolean', description: 'Disables this item only' },
  className: { type: 'string', description: 'Additional CSS class applied to the item element' },
  style: { type: 'React.CSSProperties', description: 'Inline style overrides applied to the item element' },
});

export const accordionHeadingProps = defineProps<IAccordionItemHeadingProps>({
  children: { type: 'React.ReactNode', description: 'Usually an AccordionItemButton' },
  'aria-level': { type: 'number', description: 'Heading level used for the accessible heading element', defaultValue: '3' },
  className: { type: 'string', description: 'Additional CSS class applied to the heading element' },
  style: { type: 'React.CSSProperties', description: 'Inline style overrides applied to the heading element' },
});

export const accordionButtonProps = defineProps<IAccordionItemButtonProps>({
  children: { type: 'React.ReactNode', description: 'Button content, typically the item title' },
  className: { type: 'string', description: 'Additional CSS class applied to the button element' },
  style: { type: 'React.CSSProperties', description: 'Inline style overrides applied to the button element' },
});

export const accordionPanelProps = defineProps<IAccordionItemPanelProps>({
  children: { type: 'React.ReactNode', description: 'Panel content' },
  className: { type: 'string', description: 'Additional CSS class applied to the panel element' },
  style: { type: 'React.CSSProperties', description: 'Inline style overrides applied to the panel element' },
});

export const accordionStateProps = defineProps<IAccordionItemStateProps>({
  children: { type: '(state: IAccordionItemState) => React.ReactNode', required: true, description: 'Render prop receiving the current item state' },
});

export const backgroundImageProps = defineProps<IBackgroundImageProps>({
  src: { type: 'string', required: true, description: 'Image URL' },
  children: { type: 'React.ReactNode', description: 'Content rendered on top of the background image' },
  radius: { type: "'none' | 'small' | 'medium' | 'large' | 'xLarge' | 'circular' | string", description: 'Border radius — Fluent token key or CSS value (default none)' },
  className: { type: 'string', description: 'Additional CSS class for the root element' },
  style: { type: 'React.CSSProperties', description: 'Inline style overrides' },
});

export const imageTextOverlayProps = defineProps<IImageTextOverlayProps>({
  src: { type: 'string', required: true, description: 'Background image URL forwarded to BackgroundImage.' },
  srcSet: { type: 'string', description: 'Responsive srcSet forwarded to BackgroundImage.' },
  sizes: { type: 'string', description: 'Sizes hint paired with srcSet.' },
  alt: { type: 'string', description: 'Accessible description of the background image.' },
  imageOpacity: { type: 'number', description: 'Image opacity 0–1, independent of the scrim. Default: 1.' },
  scrimColor: { type: 'string', description: 'Scrim CSS color (transparent, solid, or alpha). Default: #000000.' },
  scrimOpacity: { type: 'number', description: 'Scrim opacity 0–1, merged into one painted layer. Default: 0.' },
  value: { type: 'string', description: 'Controlled HTML document, following the TextControl contract.' },
  defaultValue: { type: 'string', description: 'Initial HTML document for uncontrolled usage.' },
  onChange: { type: '(change: TextControlChange) => void', description: 'Called with HTML, JSON, and the editor instance after edits.' },
  editable: { type: 'boolean', description: 'Enables or disables all editing behavior. Read-only hides the toolbar. Default: true.' },
  contentBackground: { type: 'string', description: 'Content surface CSS color — transparent, solid, or alpha. Painted exactly once. Default: transparent.' },
  contentColor: { type: 'string', description: 'Default overlay text color; authored inline colors win. Default: #ffffff.' },
  contentPosition: { type: 'ImageTextOverlayContentPosition', description: "One of nine positions (top/center/bottom × left/center/right). Default: 'bottom-left'." },
  contentWidth: { type: 'string | number', description: 'Preferred content width. Default: 65% on frames >= 480px, 100% on narrow frames, always clamped to the available width.' },
  contentPadding: { type: 'string | number', description: 'Inner padding of the content surface. Default: 1.5rem.' },
  freeLayout: { type: 'IImageTextOverlayFreeLayout', description: 'Controlled free-layout config — x/y are normalized proportions of the available frame travel, width a proportion of the frame width (all relative to the image frame, never the viewport). Enables drag/resize editing and replaces the nine contentPosition presets. Invalid values are normalized to [0, 1].' },
  defaultFreeLayout: { type: 'IImageTextOverlayFreeLayout', description: 'Initial free layout for uncontrolled usage. Default: { x: 0, y: 0, width: 1 }.' },
  onFreeLayoutChange: { type: '(layout: IImageTextOverlayFreeLayout) => void', description: 'Called exactly once when a drag or resize interaction completes with a changed layout — never mid-gesture, never canceled, never for rich-text edits. The consumer owns persistence.' },
  minHeight: { type: 'string | number', description: 'Minimum frame height (image geometry); the frame grows with content. Default: 16rem.' },
  toolbar: { type: 'TextControlToolbarOptions', description: 'Configures optional editing-toolbar groups, same options as TextControl.' },
  fontFamilies: { type: 'ReadonlyArray<ITextControlFont | IBrandCenterFont>', description: 'Host-provided fonts for the font family picker, same contract as TextControl.' },
  fontFamily: { type: 'string', description: 'Font family used by the editing surface.' },
  onFocus: { type: '(event: FocusEvent) => void', description: 'Called when the editing surface receives focus.' },
  onBlur: { type: '(event: FocusEvent) => void', description: 'Called when the editing surface loses focus.' },
  className: { type: 'string', description: 'Additional Emotion class for the root.' },
  style: { type: 'React.CSSProperties', description: 'Inline style for the root.' },
});

export const timelineProps = defineProps<ITimelineProps>({
  children: { type: 'React.ReactNode', description: 'Timeline.Item components' },
  active: { type: 'number', description: 'Index of the active element (default -1)' },
  color: { type: 'string', description: 'CSS color for active items — defaults to Fluent brand color' },
  bulletSize: { type: 'number', description: 'Diameter of the bullet in px (default 20)' },
  lineWidth: { type: 'number', description: 'Width of the connecting line in px (default 4)' },
  align: { type: "'left' | 'right'", description: 'Position of the bullet and line relative to content (default left)' },
  reverseActive: { type: 'boolean', description: 'Reverse the active direction without reordering items' },
  className: { type: 'string', description: 'Additional CSS class' },
  style: { type: 'React.CSSProperties', description: 'Inline style overrides' },
});

export const timelineItemProps = defineProps<ITimelineItemProps>({
  title: { type: 'React.ReactNode', description: 'Item title displayed next to the bullet' },
  children: { type: 'React.ReactNode', description: 'Content displayed below the title' },
  bullet: { type: 'React.ReactNode', description: 'Custom node rendered inside the bullet (icon, avatar, etc.)' },
  color: { type: 'string', description: 'Per-item color override' },
  lineVariant: { type: "'solid' | 'dashed' | 'dotted'", description: 'Line border style (default solid)' },
  active: { type: 'boolean', description: 'Force active state on this item' },
  lineActive: { type: 'boolean', description: 'Force line-active state on this item' },
  className: { type: 'string', description: 'Additional CSS class' },
  style: { type: 'React.CSSProperties', description: 'Inline style overrides' },
});

export const skeletonLoaderProps = defineProps<ISkeletonLoaderProps>({
  loading: { type: 'boolean', required: true, description: 'When true, shows skeleton; when false, shows children' },
  children: { type: 'React.ReactNode', required: true, description: 'Your component rendered when not loading' },
  name: { type: 'string', description: 'Name for registry lookup and CLI capture' },
  initialBones: { type: 'SkeletonResult | ResponsiveBones', description: 'Pre-generated bones (single or responsive)' },
  color: { type: 'string', description: 'Bone fill color (overrides config & Fluent token)' },
  darkColor: { type: 'string', description: 'Dark mode bone fill color' },
  animate: { type: "'pulse' | 'shimmer' | 'solid' | boolean", description: 'Animation style (default: pulse)' },
  stagger: { type: 'number | boolean', description: 'Stagger delay between bones in ms (true = 80ms)' },
  transition: { type: 'number | boolean', description: 'Fade-out transition in ms (true = 300ms)' },
  boneClass: { type: 'string', description: 'CSS class applied to each bone element' },
  className: { type: 'string', description: 'Additional CSS class for the container' },
  style: { type: 'React.CSSProperties', description: 'Inline styles for the container' },
  fallback: { type: 'React.ReactNode', description: 'Shown when loading but no bones available' },
  fixture: { type: 'React.ReactNode', description: 'Mock content for build-time capture' },
  snapshotConfig: { type: 'SnapshotConfig', description: 'Controls how bones are extracted from the DOM' },
});

export const stepperProps = defineProps<IStepperProps>({
  children: { type: 'React.ReactNode', description: 'Stepper.Step and Stepper.Completed components' },
  active: { type: 'number', required: true, description: 'Index of the active step (0-based)' },
  onStepClick: { type: '(stepIndex: number) => void', description: 'Called when a clickable step is clicked' },
  color: { type: 'string', description: 'CSS color for active and completed steps — defaults to Fluent brand' },
  iconSize: { type: 'number', description: 'Diameter of the step icon in px (default 34)' },
  orientation: { type: "'horizontal' | 'vertical'", description: "Orientation of the stepper (default 'horizontal')" },
  iconPosition: { type: "'left' | 'right'", description: "Icon position relative to the step body (default 'left')" },
  allowNextStepsSelect: { type: 'boolean', description: 'Allow clicking steps ahead of the current step (default true)' },
  completedIcon: { type: 'React.ReactNode', description: 'Global completed icon for all steps' },
  progressIcon: { type: 'React.ReactNode', description: 'Global progress icon for all steps' },
  className: { type: 'string', description: 'Additional CSS class' },
  style: { type: 'React.CSSProperties', description: 'Inline style overrides' },
});

export const stepperStepProps = defineProps<IStepperStepProps>({
  label: { type: 'React.ReactNode', description: 'Step label' },
  description: { type: 'React.ReactNode', description: 'Step description shown below the label' },
  icon: { type: 'React.ReactNode', description: 'Custom icon for the step (defaults to step number)' },
  completedIcon: { type: 'React.ReactNode', description: 'Icon displayed when step is completed' },
  progressIcon: { type: 'React.ReactNode', description: 'Icon displayed when step is in progress' },
  color: { type: 'string', description: 'Per-step color override' },
  withIcon: { type: 'boolean', description: 'Whether to show the step icon (default true)' },
  allowStepSelect: { type: 'boolean', description: 'Allow clicking this step (default true)' },
  loading: { type: 'boolean', description: 'Indicates loading state' },
  children: { type: 'React.ReactNode', description: 'Content rendered when this step is active' },
  className: { type: 'string', description: 'Additional CSS class' },
  style: { type: 'React.CSSProperties', description: 'Inline style overrides' },
});

export const otpFieldProps = defineProps<IOTPFieldProps>({
  length: { type: 'number', required: true, description: 'Number of OTP input slots' },
  value: { type: 'string', description: 'Current OTP value (controlled)' },
  defaultValue: { type: 'string', description: 'Default OTP value (uncontrolled)' },
  onChange: { type: '(value: string) => void', description: 'Called when the OTP value changes' },
  onComplete: { type: '(value: string) => void', description: 'Called when all slots are filled' },
  validationType: { type: "'numeric' | 'alpha' | 'alphanumeric' | 'none'", description: "Validation type — restricts accepted characters (default 'numeric')" },
  sanitizeValue: { type: '(value: string) => string', description: "Custom sanitize function when validationType is 'none'" },
  mask: { type: 'boolean', description: 'Whether to mask entered characters like a password (default false)' },
  autoComplete: { type: 'string', description: "Autocomplete attribute for the first input (default 'one-time-code')" },
  disabled: { type: 'boolean', description: 'Whether the field is disabled' },
  readOnly: { type: 'boolean', description: 'Whether the field is read-only' },
  label: { type: 'string', description: 'Label displayed above the field' },
  message: { type: 'string', description: 'Validation message displayed below the field' },
  messageType: { type: "'error' | 'info' | 'warning' | 'success'", description: 'Validation message type' },
  required: { type: 'boolean', description: 'Whether the field is required' },
  size: { type: "'small' | 'medium' | 'large'", description: "Size of each input slot (default 'medium')" },
  gap: { type: 'number', description: 'Gap between input slots in px (default 8)' },
  separatorAfter: { type: 'number[]', description: 'Separator rendered between groups (e.g. after index 2 of 6 digits)' },
  separator: { type: 'React.ReactNode', description: "Character or element used as separator (default '–')" },
  placeholder: { type: 'string', description: "Placeholder character for empty slots (default '')" },
  className: { type: 'string', description: 'Additional CSS class for the root element' },
  style: { type: 'React.CSSProperties', description: 'Inline style overrides for the root element' },
});

export const inlineSvgProps = defineProps<IInlineSVGProps>({
  src: { type: 'string', required: true, description: 'SVG source — URL, data URI, or raw SVG string' },
  cacheRequests: { type: 'boolean', description: 'Cache remote SVG requests in memory (default true)' },
  title: { type: 'string | null', description: 'Title for the SVG — overrides existing <title>, pass null to remove' },
  description: { type: 'string', description: 'Description for the SVG — overrides existing <desc>' },
  uniquifyIDs: { type: 'boolean', description: 'Append a hash to SVG IDs to prevent collisions (default false)' },
  uniqueHash: { type: 'string', description: 'Custom hash string for uniquifyIDs (default random 8-char)' },
  baseURL: { type: 'string', description: 'Base URL prepended to url(#…) references when using uniquifyIDs' },
  preProcessor: { type: '(code: string) => string', description: 'Pre-process the SVG string before parsing' },
  fetchOptions: { type: 'RequestInit', description: 'Custom options passed to the fetch call' },
  loader: { type: 'React.ReactNode', description: 'Content shown while the SVG is loading' },
  children: { type: 'React.ReactNode', description: 'Fallback content rendered on error or unsupported browser' },
  innerRef: { type: 'React.Ref<SVGSVGElement | null>', description: 'Ref forwarded to the rendered <svg> element' },
  onLoad: { type: '(src: string, isCached: boolean) => void', description: 'Called after the SVG is successfully loaded' },
  onError: { type: '(error: Error) => void', description: 'Called when loading fails' },
  width: { type: 'number | string', description: 'Width applied to the SVG element' },
  height: { type: 'number | string', description: 'Height applied to the SVG element' },
  className: { type: 'string', description: 'Additional CSS class for the wrapper' },
  style: { type: 'React.CSSProperties', description: 'Inline style overrides for the wrapper' },
});

/* ═══════════════════════════════════════════════
 * RichTextEditor
 * ═══════════════════════════════════════════════ */

/* ═══════════════════════════════════════════════
 * EmojiPicker
 * ═══════════════════════════════════════════════ */

export const emojiPickerProps = defineProps<IEmojiPickerProps>({
  onEmojiSelect: { type: '(emoji: string) => void', required: true, description: 'Callback fired with the selected emoji character when the user clicks an emoji.' },
  trigger: { type: 'React.ReactElement', required: true, description: 'Element rendered as the popover trigger. Must accept a forwarded ref and onClick.' },
  open: { type: 'boolean', description: 'Controls the open state in controlled mode. Omit to let the component manage it internally.' },
  onOpenChange: { type: '(open: boolean) => void', description: 'Called whenever the open state should change. Pair with the open prop for controlled mode.' },
  positioning: { type: "PopoverProps['positioning']", description: "FluentUI Popover positioning strategy. Defaults to 'below-start'." },
  popoverWidth: { type: 'number', description: 'Width of the picker panel in pixels. Defaults to 260.' },
  maxGridHeight: { type: 'number', description: 'Maximum height of the emoji grid before it becomes scrollable. Defaults to 200.' },
  searchPlaceholder: { type: 'string', description: "Placeholder shown inside the search input. Defaults to 'Search emoji\u2026'." },
  className: { type: 'string', description: 'Optional CSS class applied to the PopoverSurface element.' },
  style: { type: 'React.CSSProperties', description: 'Optional inline styles applied to the PopoverSurface element.' },
});

const ICON_COLLECTION_CATEGORY_DEF: IInterfaceDefinition = {
  name: 'IIconCollectionCategory',
  properties: defineProps<IIconCollectionCategory>({
    key: { type: 'string', required: true, description: 'Stable category key.' },
    label: { type: 'string', required: true, description: 'Short label shown in the compact category tab.' },
    tooltip: { type: 'string', required: true, description: 'Tooltip shown for the category.' },
    icons: { type: 'string[]', required: true, description: 'Iconify icon names in this category.' },
  }),
};

const ICON_COLLECTION_DEF: IInterfaceDefinition = {
  name: 'IIconCollection',
  properties: defineProps<IIconCollection>({
    key: { type: 'string', required: true, description: 'Stable collection key.' },
    label: { type: 'string', required: true, description: 'Display name shown in the collection switcher.' },
    isColor: { type: 'boolean', required: true, description: 'True when the SVGs carry their own colours and should not be tinted.' },
    apiPrefix: { type: 'string', description: 'Iconify API prefix used for lazy loading icons.' },
    categories: { type: 'IIconCollectionCategory[]', required: true, description: 'Static categories, or an empty array when loaded from Iconify on demand.', interfaceDefinition: ICON_COLLECTION_CATEGORY_DEF },
  }),
};

export const iconPickerProps = defineProps<IIconPickerProps>({
  onIconSelect: { type: '(iconName: string) => void', required: true, description: 'Callback fired with the selected Iconify icon name when the user clicks an icon.' },
  trigger: { type: 'React.ReactElement', required: true, description: 'Element rendered as the popover trigger. Must accept a forwarded ref and onClick.' },
  open: { type: 'boolean', description: 'Controls the open state in controlled mode. Omit to let the component manage it internally.' },
  onOpenChange: { type: '(open: boolean) => void', description: 'Called whenever the open state should change. Pair with the open prop for controlled mode.' },
  positioning: { type: "PopoverProps['positioning']", description: "FluentUI Popover positioning strategy. Defaults to 'below-start'." },
  popoverWidth: { type: 'number', description: 'Width of the picker panel in pixels. Defaults to 320.' },
  maxGridHeight: { type: 'number', description: 'Maximum height of the icon grid before it becomes scrollable. Defaults to 240.' },
  iconSize: { type: 'number', description: 'Size in pixels for each rendered icon. Defaults to 28.' },
  searchPlaceholder: { type: 'string', description: "Placeholder shown inside the search input. Defaults to 'Search icons…'." },
  collections: { type: 'IIconCollection[]', description: 'Collections available in the picker. Pass a subset of ICON_COLLECTIONS to restrict available sets.', interfaceDefinition: ICON_COLLECTION_DEF },
  defaultCollection: { type: 'string', description: 'Collection key to activate when the picker first opens.' },
  className: { type: 'string', description: 'Optional CSS class applied to the PopoverSurface element.' },
  style: { type: 'React.CSSProperties', description: 'Optional inline styles applied to the PopoverSurface element.' },
});

export const richTextEditorProps = defineProps<IRichTextEditorProps>({
  content: { type: 'string', description: 'Initial HTML content for the editor' },
  placeholder: { type: 'string', description: 'Placeholder text shown when the editor is empty' },
  editable: { type: 'boolean', description: 'Whether the editor is editable (default: true)' },
  withCodeHighlightStyles: { type: 'boolean', description: 'Enable code-block syntax highlight styles (default: true)' },
  withTypographyStyles: { type: 'boolean', description: 'Apply typography styles to the content area (default: true)' },
  labels: { type: "Partial<IRichTextEditorLabels>", description: 'Override any toolbar button label or aria-label string' },
  variant: { type: "'default' | 'subtle'", description: 'Visual variant — subtle has less chrome (default: default)' },
  onSourceCodeTextSwitch: { type: '(isActive: boolean) => void', description: 'Called when the source code toggle changes state' },
  onContentChange: { type: '(html: string, json: Record<string, unknown>) => void', description: 'Called on every content change with HTML and JSON representations' },
  onFocus: { type: '(event: FocusEvent) => void', description: 'Called when the editor gains focus' },
  onBlur: { type: '(event: FocusEvent) => void', description: 'Called when the editor loses focus' },
  onCreate: { type: '() => void', description: 'Called once when the editor instance is first created' },
  onSelectionChange: { type: '() => void', description: 'Called when the text selection changes' },
  fontFamily: { type: 'string', description: 'Font family applied to the content area (CSS font-family value)' },
  fontFamilies: { type: 'string[]', description: 'Font families available in the FontFamily toolbar picker' },
  contentBackground: { type: 'string', description: 'Background color of the editor content area (any CSS color value)' },
  onGetContentAsEmailHtml: { type: '(emailHtml: string) => void', description: 'Called on every content change with a complete inline-styled, email-safe HTML document' },
  onImageUpload: { type: '(file: File, insertImage: (src: string) => void) => void', description: 'Called when user selects an image. Call insertImage(src) to insert it. Defaults to base64 insertion.' },
  imageCrop: { type: 'IRichTextEditorImageCropOptions', description: 'Optional Fluent crop dialog configuration shown before image insertion.' },
  bgColorPickerColors: { type: 'string[]', description: 'Colors available in the BgColorPicker toolbar control palette' },
  children: { type: 'React.ReactNode', required: true, description: 'Child editor components (Toolbar, Content, etc.)' },
  className: { type: 'string', description: 'Additional CSS class for the root element' },
  style: { type: 'React.CSSProperties', description: 'Inline styles for the root element' },
});

export const textControlProps = defineProps<TextControlProps>({
  value: { type: 'string', description: 'Controlled HTML document.' },
  defaultValue: { type: 'string', description: 'Initial HTML document for uncontrolled usage.' },
  onChange: { type: '(change: TextControlChange) => void', description: 'Called with HTML, JSON, and the editor instance after edits.' },
  editable: { type: 'boolean', description: 'Enables or disables all editing behavior. Default: true.' },
  placeholder: { type: 'string', description: 'Placeholder shown when the document is empty.' },
  toolbarVisibility: { type: "'always' | 'never'", description: 'Shows the toolbar above the editor or hides it.' },
  toolbar: { type: 'TextControlToolbarOptions', description: 'Configures optional editing-toolbar groups.' },
  image: { type: 'TextControlImageOptions', description: 'Configures image insertion, accepted files, and advanced cropping.' },
  link: { type: 'TextControlLinkOptions', description: 'Configures safe links and default target behavior.' },
  table: { type: 'TextControlTableOptions', description: 'Configures table insertion limits and the default bordered or borderless rendering style.' },
  contentBackground: { type: 'string', description: 'Background color of the editable surface.' },
  fontFamilies: { type: 'ReadonlyArray<ITextControlFont | IBrandCenterFont>', description: 'Host-provided fonts for the Font family picker, grouped as Brand Center, system and custom. Pass `useBrandCenterFonts` results directly — Fluent UI fallback entries flagged with `isFallback: true` are automatically classified as system fonts. Standard fonts are always included and entries are de-duplicated by family name with the host list winning.' },
  fontFamily: { type: 'string', description: 'Font family used by the editing surface.' },
  minHeight: { type: 'string | number', description: 'Minimum editor surface height.' },
  maxHeight: { type: 'string | number', description: 'Maximum editor surface height.' },
  toolbarContent: { type: 'React.ReactNode', description: 'Additional content appended to the editing toolbar.' },
  renderAiAction: { type: '(editor: Editor) => React.ReactNode', description: 'Render an AI action in the toolbar.' },
  renderImagePicker: { type: 'TextControlRenderImagePicker', description: 'Render a host-defined image picker using the supplied Fluent toolbar trigger and return a URL or File through onPick.' },
  onImageUpload: { type: '(file: File, insertImage: (src: string) => void) => void', description: 'Upload an image and insert the resulting URL.' },
  onFocus: { type: '(event: FocusEvent) => void', description: 'Called when the editing surface receives focus.' },
  onBlur: { type: '(event: FocusEvent) => void', description: 'Called when the editing surface loses focus.' },
  className: { type: 'string', description: 'Additional Emotion class for the root.' },
  style: { type: 'React.CSSProperties', description: 'Inline style for the root.' },
});

const HERO_ITEM_DEF: IInterfaceDefinition = {
  name: 'IHeroItem',
  properties: defineProps<IHeroItem>({
    id: { type: 'string', required: true, description: 'Unique identifier for the item' },
    mediaType: { type: "'image' | 'video'", required: true, description: 'Media type: image or video' },
    src: { type: 'string', required: true, description: 'Image or video URL' },
    alt: { type: 'string', description: 'Accessible alt / label text' },
    title: { type: 'string', description: 'Overlay title (optional)' },
    description: { type: 'string', description: 'Overlay description (optional)' },
    callToActionLabel: { type: 'string', description: 'Call-to-action button label (optional)' },
    callToActionUrl: { type: 'string', description: 'Call-to-action target URL (optional)' },
    textPosition: { type: 'HeroTextPosition', description: "Position of the overlay text (default: 'bottom-left')" },
    overlayOpacity: { type: 'number', description: 'Gradient scrim opacity 0–1 (default: 0.45)' },
    autoPlay: { type: 'boolean', description: 'Auto-play the video on mount (only applies when mediaType="video"). Mutes the video automatically.' },
    loop: { type: 'boolean', description: 'Loop the video continuously (only applies when mediaType="video")' },
    videoControls: { type: 'boolean', description: 'Show native video player controls (only applies when mediaType="video", default: true). Set to false for silent autoplay background video.' },
  }),
};

const HERO_ROTATION_DEF: IInterfaceDefinition = {
  name: 'IHeroRotation',
  properties: defineProps<IHeroRotation>({
    mode: { type: "'interval' | 'refresh'", required: true, description: 'Rotation mode: interval cycles automatically; refresh picks a random starting item on mount.' },
    intervalMs: { type: 'number', description: 'Milliseconds between rotations when mode is "interval". Default: 5000.' },
  }),
};

export const heroItemProps = HERO_ITEM_DEF.properties;

export const heroProps = defineProps<IHeroProps>({
  items: { type: 'IHeroItem[]', required: true, description: 'Collection of hero items to display', interfaceDefinition: HERO_ITEM_DEF },
  layout: { type: "'fullscreen' | 'split' | 'featured' | 'mosaic' | 'grid' | 'filmstrip' | 'carousel'", description: "Visual layout variant (default: 'fullscreen')" },
  mosaicOverflowMode: { type: "'marquee' | 'scroll'", description: "Only applies when layout='mosaic' and items.length > 5. Controls overflow presentation: 'marquee' (default) auto-scrolls, 'scroll' is manually scrollable." },
  height: { type: 'string | number', description: "Height applied to each media cell. For 'grid' and 'filmstrip' this is per-item height; for other layouts it's total container height. Accepts CSS length or number (px). Default: '480px'" },
  borderRadius: { type: 'string', description: 'Border radius applied to each item cell (default: tokens.borderRadiusMedium)' },
  rotation: { type: 'IHeroRotation', description: "Item rotation settings for fullscreen, split, and featured layouts. Controls how items cycle when pool has more items than displayed. Modes: 'interval' (auto-rotate every intervalMs) or 'refresh' (random starting position on mount).", interfaceDefinition: HERO_ROTATION_DEF },
  className: { type: 'string', description: 'Optional CSS class applied to the root element' },
  styles: { type: 'React.CSSProperties', description: 'Optional inline styles applied to the root element' },
});

const EVENT_ITEM_DEF: IInterfaceDefinition = {
  name: 'IEventItem',
  properties: [
    { name: 'title', type: 'string', required: true, description: 'Event title.' },
    { name: 'startDate', type: 'string | Date', required: true, description: 'Event start date — ISO string or Date object.' },
    { name: 'id', type: 'string', description: 'Optional unique identifier.' },
    { name: 'category', type: 'string', description: 'Category / type label shown above the title (e.g. "CONFERENCE", "WEBINAR").' },
    { name: 'description', type: 'string', description: 'Short description / body text.' },
    { name: 'endDate', type: 'string | Date', description: 'Event end date — ISO string or Date object.' },
    { name: 'isAllDay', type: 'boolean', description: 'When true, displays "All day" instead of a time range.' },
    { name: 'location', type: 'string', description: 'Physical venue or "Online".' },
    { name: 'isVirtual', type: 'boolean', description: 'When true, displays a virtual/Teams indicator and enables the joinUrl button.' },
    { name: 'joinUrl', type: 'string', description: 'URL to join a virtual event — shown as a "Join" button when isVirtual is true.' },
    { name: 'organizer', type: 'string', description: 'Organizer display name.' },
    { name: 'imageUrl', type: 'string', description: 'Event cover image URL.' },
    { name: 'attendees', type: 'number', description: 'Number of attendees.' },
    { name: 'maxAttendees', type: 'number', description: 'Maximum capacity — displayed as "248 / 500" when provided.' },
    { name: 'status', type: "'upcoming' | 'ongoing' | 'past' | 'cancelled'", description: 'Event status badge. "upcoming" shows no badge.' },
  ],
};

export const eventCardProps = defineProps<IEventCardProps>({
  item: { type: 'IEventItem', required: true, description: 'Event content data.', interfaceDefinition: EVENT_ITEM_DEF },
  imageHeight: { type: 'number', description: 'Height of the preview image in px (default 160)' },
  linkUrl: { type: 'string', description: 'If provided, clicking the card opens this URL in a new tab' },
  onClick: { type: '(ev: React.MouseEvent<HTMLDivElement>) => void', description: 'Custom click handler' },
  isOverDue: { type: 'boolean', description: 'Show the card with an overdue / warning colour accent' },
  variant: { type: "'default' | 'overlay'", description: "Visual variant: 'default' (stacked) or 'overlay' (full-bleed with gradient)" },
  locale: { type: 'string', description: 'Locale used for date formatting (default: browser locale)' },
  timeZone: { type: 'string', description: 'IANA time-zone identifier used for date formatting (default: browser timezone)' },
  headlineLines: { type: 'number', description: 'Max number of lines to show for the title (default 2)' },
  descriptionLines: { type: 'number', description: 'Max number of lines to show for the description (default 3)' },
  showDescription: { type: 'boolean', description: 'Show the description text. @default true' },
  showMeta: { type: 'boolean', description: 'Show the event meta (date/time, location, organizer). @default true' },
  showLocation: { type: 'boolean', description: 'Show the location row in meta. @default true' },
  showOrganizer: { type: 'boolean', description: 'Show the organizer row in meta. @default true' },
  showAttendees: { type: 'boolean', description: 'Show the attendees count in meta. @default true' },
  showStatus: { type: 'boolean', description: 'Show the status badge. @default true' },
  showAddToCalendar: { type: 'boolean', description: 'Show a top-right action that downloads this event as an .ics calendar file. @default true' },
});

export const eventCardCompactProps = defineProps<IEventCardCompactProps>({
  item: { type: 'IEventItem', required: true, description: 'Event content data.', interfaceDefinition: EVENT_ITEM_DEF },
  imageWidth: { type: 'number', description: 'Width (px) of the left/right image panel or date-badge column. @default 90' },
  height: { type: 'number', description: 'Minimum card height in px (card can grow taller to fit content)' },
  imagePosition: { type: "'left' | 'right'", description: "Side on which the image / date-badge panel is rendered. @default 'left'" },
  variant: { type: "'default' | 'flat' | 'overlay'", description: "Visual variant: 'default' (rounded with shadow), 'flat' (no shadow, brand border), or 'overlay' (full-bleed with gradient)" },
  linkUrl: { type: 'string', description: 'If provided, clicking the card opens this URL in a new tab' },
  onClick: { type: '(ev: React.MouseEvent<HTMLDivElement>) => void', description: 'Custom click handler' },
  isOverDue: { type: 'boolean', description: 'Show the card with an overdue / warning colour accent' },
  locale: { type: 'string', description: 'Locale used for date formatting (default: browser locale)' },
  timeZone: { type: 'string', description: 'IANA time-zone identifier used for date formatting (default: browser timezone)' },
  headlineLines: { type: 'number', description: 'Max number of lines to show for the title' },
  descriptionLines: { type: 'number', description: 'Max number of lines to show for the description' },
  showDescription: { type: 'boolean', description: 'Show the description text. @default false' },
  showMeta: { type: 'boolean', description: 'Show the event meta row. @default true' },
  showLocation: { type: 'boolean', description: 'Show the location row in meta. @default true' },
  showOrganizer: { type: 'boolean', description: 'Show the organizer in meta. @default false' },
  showAttendees: { type: 'boolean', description: 'Show the attendees count in meta. @default false' },
  showStatus: { type: 'boolean', description: 'Show the status badge. @default true' },
  showAddToCalendar: { type: 'boolean', description: 'Show a top-right action that downloads this event as an .ics calendar file. @default true' },
  leftPanelContent: { type: "'date' | 'time'", description: "What to display in the left panel when there is no image: 'date' (full date badge) or 'time' (compact time). @default 'date'" },
});

export const eventBigCardProps = defineProps<IEventBigCardProps>({
  item: { type: 'IEventItem', required: true, description: 'Event content data.', interfaceDefinition: EVENT_ITEM_DEF },
  imageWidth: { type: 'number', description: 'Width (px) of the image panel on the left. @default 320' },
  cardHeight: { type: 'number', description: 'Minimum card height in px. @default 340' },
  variant: { type: "'default' | 'overlay'", description: "Visual variant: 'default' (image left, content right) or 'overlay' (full-bleed with gradient)" },
  linkUrl: { type: 'string', description: 'If provided, clicking the card opens this URL in a new tab' },
  onClick: { type: '(ev: React.MouseEvent<HTMLDivElement>) => void', description: 'Custom click handler' },
  isOverDue: { type: 'boolean', description: 'Show the card with an overdue / warning colour accent' },
  locale: { type: 'string', description: 'Locale used for date formatting (default: browser locale)' },
  timeZone: { type: 'string', description: 'IANA time-zone identifier used for date formatting (default: browser timezone)' },
  headlineLines: { type: 'number', description: 'Max number of lines to show for the title' },
  descriptionLines: { type: 'number', description: 'Max number of lines to show for the description' },
  showDescription: { type: 'boolean', description: 'Show the description text. @default true' },
  showMeta: { type: 'boolean', description: 'Show the event meta. @default true' },
  showLocation: { type: 'boolean', description: 'Show the location row in meta. @default true' },
  showOrganizer: { type: 'boolean', description: 'Show the organizer in meta. @default true' },
  showAttendees: { type: 'boolean', description: 'Show the attendees count in meta. @default true' },
  showStatus: { type: 'boolean', description: 'Show the status badge. @default true' },
  showAddToCalendar: { type: 'boolean', description: 'Show a top-right action that downloads this event as an .ics calendar file. @default true' },
});

export const eventFeedItemProps = defineProps<IEventFeedItem>({
  id: { type: 'string', required: true, description: 'Unique key used as React key and for drag-and-drop identification' },
  linkUrl: { type: 'string', description: 'Optional URL to navigate to when the card is clicked' },
  title: { type: 'string', required: true, description: 'Event title' },
  category: { type: 'string', description: 'Category / type label shown above the title' },
  description: { type: 'string', description: 'Short description / body text' },
  startDate: { type: 'string | Date', required: true, description: 'Event start date — ISO string or Date object' },
  endDate: { type: 'string | Date', description: 'Event end date — ISO string or Date object' },
  isAllDay: { type: 'boolean', description: 'When true, displays "All day" instead of a time range' },
  location: { type: 'string', description: 'Physical venue or "Online"' },
  isVirtual: { type: 'boolean', description: 'When true, displays a virtual/Teams indicator' },
  joinUrl: { type: 'string', description: 'URL to join a virtual event — shown as a "Join" button when isVirtual is true' },
  organizer: { type: 'string', description: 'Organizer display name' },
  imageUrl: { type: 'string', description: 'Image URL' },
  attendees: { type: 'number', description: 'Number of attendees' },
  maxAttendees: { type: 'number', description: 'Maximum capacity — displayed as "248 / 500" when provided' },
  status: { type: 'string', description: 'Event status (e.g., "Confirmed", "Tentative", "Cancelled")' },
});

const EVENT_FEED_ITEM_DEF: IInterfaceDefinition = {
  name: 'IEventFeedItem',
  properties: [
    { name: 'id', type: 'string', required: true, description: 'Unique key used as React key and for drag-and-drop identification.' },
    { name: 'title', type: 'string', required: true, description: 'Event title.' },
    { name: 'startDate', type: 'string | Date', required: true, description: 'Event start date — ISO string or Date object.' },
    { name: 'category', type: 'string', description: 'Category / type label shown above the title (e.g. "CONFERENCE", "WEBINAR").' },
    { name: 'description', type: 'string', description: 'Short description / body text.' },
    { name: 'endDate', type: 'string | Date', description: 'Event end date — ISO string or Date object.' },
    { name: 'isAllDay', type: 'boolean', description: 'When true, displays "All day" instead of a time range.' },
    { name: 'location', type: 'string', description: 'Physical venue or "Online".' },
    { name: 'isVirtual', type: 'boolean', description: 'When true, displays a virtual/Teams indicator and enables the joinUrl button.' },
    { name: 'joinUrl', type: 'string', description: 'URL to join a virtual event — shown as a "Join" button when isVirtual is true.' },
    { name: 'organizer', type: 'string', description: 'Organizer display name.' },
    { name: 'imageUrl', type: 'string', description: 'Event cover image URL.' },
    { name: 'attendees', type: 'number', description: 'Number of attendees.' },
    { name: 'maxAttendees', type: 'number', description: 'Maximum capacity — displayed as "248 / 500" when provided.' },
    { name: 'status', type: "'upcoming' | 'ongoing' | 'past' | 'cancelled'", description: 'Event status badge. "upcoming" shows no badge.' },
    { name: 'linkUrl', type: 'string', description: 'Optional URL to navigate to when the card is clicked.' },
  ],
};

export const eventFeedProps = defineProps<IEventFeedProps>({
  items: { type: 'IEventFeedItem[]', required: true, description: 'Collection of event items to display.', interfaceDefinition: EVENT_FEED_ITEM_DEF },
  layout: { type: "'grid' | 'list' | 'filmstrip' | 'marquee' | 'carousel' | 'feature' | 'masonry' | 'agenda' | 'minilist'", description: "Visual layout variant. @default 'grid'" },
  marqueeDirection: { type: "'vertical' | 'horizontal'", description: "Scroll direction for marquee layout. @default 'vertical'" },
  locale: { type: 'string', description: 'Locale string used for date formatting (default: browser locale)' },
  timeZone: { type: 'string', description: 'IANA time-zone identifier used for date formatting (default: system timezone)' },
  height: { type: 'number | string', description: 'Fixed height for the feed container. Makes container scrollable.' },
  headlineLines: { type: 'number', description: 'Max number of lines for the headline in each card' },
  descriptionLines: { type: 'number', description: 'Max number of lines for the description in each card' },
  showDescription: { type: 'boolean', description: 'Show the description text on each card. @default true' },
  showMeta: { type: 'boolean', description: 'Show the event meta row. @default true' },
  showLocation: { type: 'boolean', description: 'Show the location row in the meta. @default true' },
  showOrganizer: { type: 'boolean', description: 'Show the organizer in the meta. @default true' },
  showAttendees: { type: 'boolean', description: 'Show the attendees count in the meta. @default true' },
  showStatus: { type: 'boolean', description: 'Show the status badge. @default true' },
  onClick: { type: '(ev: React.MouseEvent<HTMLDivElement>) => void', description: 'Custom click handler forwarded to every card' },
  draggable: { type: 'boolean', description: 'Enable drag-and-drop reordering of cards. Supported layouts: grid, list, masonry, feature. @default false' },
  onItemsReorder: { type: '(reorderedItems: IEventFeedItem[]) => void', description: 'Called after the user drops a card into a new position' },
});

export const eventMiniCardProps = defineProps<IEventMiniCardProps>({
  item: { type: 'IEventItem', required: true, description: 'Event data to display.', interfaceDefinition: EVENT_ITEM_DEF },
  onClick: { type: '(ev: React.MouseEvent<HTMLDivElement>) => void', description: 'Click handler' },
  linkUrl: { type: 'string', description: 'If provided, clicking opens this URL in a new tab' },
  headlineLines: { type: 'number', description: 'Number of lines before the headline is truncated. Defaults to 1.' },
  locale: { type: 'string', description: 'Locale for date formatting (defaults to browser locale)' },
  timeZone: { type: 'string', description: 'IANA timezone identifier (defaults to browser timezone)' },
  className: { type: 'string', description: 'Additional CSS class name' },
});

export const eventMiniListProps = defineProps<IEventMiniListProps>({
  items: { type: 'IEventItem[]', required: true, description: 'List of events to display.', interfaceDefinition: EVENT_ITEM_DEF },
  maxWidth: { type: 'string | number', description: 'Maximum width of the list container. @default 400' },
  title: { type: 'string', description: 'Optional heading rendered above the list' },
  locale: { type: 'string', description: 'Locale for date formatting (defaults to browser locale)' },
  timeZone: { type: 'string', description: 'IANA timezone identifier (defaults to browser timezone)' },
  onClick: { type: '(item: IEventItem, ev: React.MouseEvent<HTMLDivElement>) => void', description: 'Click handler — receives the event item and the mouse event' },
  emptyStateTitle: { type: 'string', description: "Title shown when there are no events. @default 'No upcoming events'" },
  emptyStateDescription: { type: 'string', description: "Description shown when there are no events. @default 'There are no scheduled events to display.'" },
  className: { type: 'string', description: 'Additional CSS class name' },
});

const NEWS_ITEM_DEF: IInterfaceDefinition = {
  name: 'INewsItem',
  properties: defineProps<INewsItem>({
    id: { type: 'string', description: 'Optional unique identifier used to key per-card settings.' },
    headline: { type: 'string', required: true, description: 'Main card headline.' },
    category: { type: 'string', description: 'Category or section label shown above the headline.' },
    bodyText: { type: 'string', description: 'Short description or body text.' },
    author: { type: 'string', description: 'Author display name.' },
    date: { type: 'string | Date', description: 'Published date as an ISO string, formatted string, or Date object.' },
    imageUrl: { type: 'string', description: 'News image URL.' },
    views: { type: 'number', description: 'Number of views shown in the stats row.' },
    likes: { type: 'number', description: 'Number of likes shown in the stats row.' },
    comments: { type: 'number', description: 'Number of comments shown in the stats row.' },
  }),
};

const NEWS_FEED_ITEM_DEF: IInterfaceDefinition = {
  name: 'INewsFeedItem',
  properties: defineProps<INewsFeedItem>({
    id: { type: 'string', required: true, description: 'Unique key used as React key and for drag/reorder identification.' },
    linkUrl: { type: 'string', description: 'Optional URL to navigate to when the card is clicked.' },
    headline: { type: 'string', required: true, description: 'Main card headline.' },
    category: { type: 'string', description: 'Category or section label shown above the headline.' },
    bodyText: { type: 'string', description: 'Short description or body text.' },
    author: { type: 'string', description: 'Author display name.' },
    date: { type: 'string | Date', description: 'Published date as an ISO string, formatted string, or Date object.' },
    imageUrl: { type: 'string', description: 'News image URL.' },
    views: { type: 'number', description: 'Number of views shown in the stats row.' },
    likes: { type: 'number', description: 'Number of likes shown in the stats row.' },
    comments: { type: 'number', description: 'Number of comments shown in the stats row.' },
  }),
};

const TEAM_DEF: IInterfaceDefinition = {
  name: 'ITeam',
  properties: defineProps<ITeam>({
    id: { type: 'string', required: true, description: 'Unique Microsoft Teams team identifier.' },
    displayName: { type: 'string', required: true, description: 'Team display name.' },
    description: { type: 'string', description: 'Optional team description.' },
    visibility: { type: 'string', description: 'Team visibility label, such as Private or Public.' },
    isArchived: { type: 'boolean', description: 'Whether the team has been archived.' },
    webUrl: { type: 'string', description: 'Direct Teams deep-link URL.' },
  }),
};

const GROUP_MEMBERSHIP_DEF: IInterfaceDefinition = {
  name: 'IGroupMembership',
  properties: defineProps<IGroupMembership>({
    id: { type: 'string', required: true, description: 'Unique group identifier.' },
    displayName: { type: 'string', required: true, description: 'Group display name.' },
    groupType: { type: 'string', description: 'Type of group, such as Security, Unified, or DynamicMembership.' },
    mail: { type: 'string', description: 'Group email address.' },
    description: { type: 'string', description: 'Group description.' },
    siteUrl: { type: 'string', description: 'SharePoint site URL for Unified / Microsoft 365 groups.' },
  }),
};

const CLOUD_DRIVE_OWNER_USER_DEF: IInterfaceDefinition = {
  name: 'ICloudDriveOwnerUser',
  properties: [
    { name: 'displayName', type: 'string', required: true, description: 'Owner display name.' },
    { name: 'email', type: 'string', required: true, description: 'Owner email address.' },
  ],
};

const CLOUD_DRIVE_OWNER_DEF: IInterfaceDefinition = {
  name: 'ICloudDriveOwner',
  properties: [
    { name: 'user', type: 'ICloudDriveOwnerUser', description: 'Owner user object when supplied by the provider.', interfaceDefinition: CLOUD_DRIVE_OWNER_USER_DEF },
  ],
};

const CLOUD_DRIVE_QUOTA_DEF: IInterfaceDefinition = {
  name: 'ICloudDriveQuota',
  properties: [
    { name: 'deleted', type: 'number', required: true, description: 'Bytes currently in the recycle bin or trash.' },
    { name: 'remaining', type: 'number', required: true, description: 'Bytes available for new files.' },
    { name: 'state', type: 'string', required: true, description: 'Provider-specific quota state, such as normal, nearing, critical, or exceeded.' },
    { name: 'total', type: 'number', required: true, description: 'Total capacity in bytes.' },
    { name: 'used', type: 'number', required: true, description: 'Bytes currently occupied by files.' },
  ],
};

const CLOUD_DRIVE_INFO_DEF: IInterfaceDefinition = {
  name: 'ICloudDriveInfo',
  properties: defineProps<ICloudDriveInfo>({
    id: { type: 'string', required: true, description: 'Unique drive identifier from the provider API.' },
    name: { type: 'string', required: true, description: 'Human-readable drive name.' },
    driveType: { type: 'string', required: true, description: 'Provider drive type, such as personal, business, documentLibrary, or shared.' },
    provider: { type: 'string', description: 'Cloud provider slug, such as onedrive, googledrive, dropbox, box, or icloud.' },
    owner: { type: 'ICloudDriveOwner', description: 'Owner information when available.', interfaceDefinition: CLOUD_DRIVE_OWNER_DEF },
    quota: { type: 'ICloudDriveQuota', description: 'Storage quota data when supplied by the provider.', interfaceDefinition: CLOUD_DRIVE_QUOTA_DEF },
    webUrl: { type: 'string', description: 'URL to open the drive in the provider web experience.' },
    createdDateTime: { type: 'string', description: 'ISO 8601 creation timestamp.' },
    lastModifiedDateTime: { type: 'string', description: 'ISO 8601 last-modified timestamp.' },
  }),
};

const LICENSE_DEF: IInterfaceDefinition = {
  name: 'ILicense',
  properties: defineProps<ILicense>({
    id: { type: 'string', required: true, description: 'Unique identifier for the license record.' },
    name: { type: 'string', required: true, description: 'Primary display name of the license or product.' },
    description: { type: 'string', description: 'Optional short description, edition, or plan tier.' },
    status: { type: 'string', description: 'Current status label, such as Active, Expired, Suspended, or Pending.' },
    iconUrl: { type: 'string', description: 'URL or data URL for the product or vendor icon.' },
    category: { type: 'string', description: 'Optional vendor or product category.' },
    expiryDate: { type: 'string | Date', description: 'Optional expiry or renewal date.' },
    seats: { type: 'number', description: 'Total seat count for multi-seat licenses.' },
    seatsUsed: { type: 'number', description: 'Number of seats currently assigned or consumed.' },
  }),
};

export const newsCardProps = defineProps<INewsCardProps>({
  item: { type: 'INewsItem', required: true, description: 'News content data (headline, category, bodyText, author, date, imageUrl)', interfaceDefinition: NEWS_ITEM_DEF },
  imageHeight: { type: 'number', description: 'Height of the preview image in px (default 160)' },
  linkUrl: { type: 'string', description: 'If provided, clicking the card opens this URL in a new tab' },
  onClick: { type: '(ev: React.MouseEvent<HTMLDivElement>) => void', description: 'Custom click handler — takes priority over linkUrl' },
  isOverDue: { type: 'boolean', description: 'Show the card with an overdue / warning colour accent' },
  variant: { type: "'default' | 'overlay'", description: "Visual variant: 'default' (stacked) or 'overlay' (full-bleed with gradient)" },
  locale: { type: 'string', description: 'Locale used for date formatting (default: browser locale)' },
  timeZone: { type: 'string', description: 'IANA time-zone identifier used for date formatting (default: browser timezone)' },
  headlineLines: { type: 'number', description: 'Max number of lines to show for the headline (default 1)' },
  bodyLines: { type: 'number', description: 'Max number of lines to show for the body text (default 3)' },
  showBodyText: { type: 'boolean', description: 'Hide body text. Defaults to true (shown). Pass false to hide.' },
  showAuthorDate: { type: 'boolean', description: 'Hide author and date in the meta row. Defaults to true (shown).' },
  showStats: { type: 'boolean', description: 'Hide view / like stats in the meta row. Defaults to true (shown).' },
  showComments: { type: 'boolean', description: 'Show the comments count in the stats row. @default true' },
  showShare: { type: 'boolean', description: 'Show a share icon-button on the card. @default false' },
  onShare: { type: '(item: INewsItem) => void', description: 'Called when the user clicks the share button', interfaceDefinition: NEWS_ITEM_DEF },
  showCardSettings: { type: 'boolean', description: 'Show a settings gear button on the card for display customization. @default false' },
});

export const newsCardCompactProps = defineProps<INewsCardCompactProps>({
  item: { type: 'INewsItem', required: true, description: 'News content data (headline, category, bodyText, author, date, imageUrl)', interfaceDefinition: NEWS_ITEM_DEF },
  imageWidth: { type: 'number', description: 'Width of the thumbnail in px (default 90)' },
  height: { type: 'number', description: 'Height of the card in px — stretches both image and content (default: auto)' },
  imagePosition: { type: "'left' | 'right'", description: "Position of the thumbnail (default 'left')" },
  variant: { type: "'default' | 'flat' | 'overlay'", description: "Visual variant: 'default' (rounded with shadow), 'flat' (no shadow with separator), or 'overlay' (full-bleed with gradient)" },
  linkUrl: { type: 'string', description: 'If provided, clicking the card opens this URL in a new tab' },
  onClick: { type: '(ev: React.MouseEvent<HTMLDivElement>) => void', description: 'Custom click handler — takes priority over linkUrl' },
  isOverDue: { type: 'boolean', description: 'Show the card with an overdue / warning colour accent' },
  locale: { type: 'string', description: 'Locale used for date formatting (default: browser locale)' },
  timeZone: { type: 'string', description: 'IANA time-zone identifier used for date formatting (default: browser timezone)' },
  headlineLines: { type: 'number', description: 'Max number of lines to show for the headline (default 1)' },
  bodyLines: { type: 'number', description: 'Max number of lines to show for the body text (default 3)' },
  showBodyText: { type: 'boolean', description: 'Hide body text. Defaults to true (shown). Pass false to hide.' },
  showAuthorDate: { type: 'boolean', description: 'Hide author and date in the meta row. Defaults to true (shown).' },
  showStats: { type: 'boolean', description: 'Hide view / like stats in the meta row. Defaults to true (shown).' },
  showComments: { type: 'boolean', description: 'Show the comments count in the stats row. @default true' },
  showShare: { type: 'boolean', description: 'Show a share icon-button on the card. @default false' },
  onShare: { type: '(item: INewsItem) => void', description: 'Called when the user clicks the share button', interfaceDefinition: NEWS_ITEM_DEF },
  showCardSettings: { type: 'boolean', description: 'Show a settings gear button on the card for display customization. @default false' },
});

export const newsBigCardProps = defineProps<INewsBigCardProps>({
  item: { type: 'INewsItem', required: true, description: 'News content data (headline, category, bodyText, author, date, imageUrl)', interfaceDefinition: NEWS_ITEM_DEF },
  imageWidth: { type: 'number', description: 'Width of the image column in px (default 320)' },
  height: { type: 'number | string', description: 'Height of the card in px or any valid CSS length (default 340)' },
  variant: { type: "'default' | 'overlay'", description: "Visual variant: 'default' (horizontal layout) or 'overlay' (full-bleed with gradient)" },
  linkUrl: { type: 'string', description: 'If provided, clicking the card opens this URL in a new tab' },
  onClick: { type: '(ev: React.MouseEvent<HTMLDivElement>) => void', description: 'Custom click handler — takes priority over linkUrl' },
  isOverDue: { type: 'boolean', description: 'Show the card with an overdue / warning colour accent' },
  locale: { type: 'string', description: 'Locale used for date formatting (default: browser locale)' },
  timeZone: { type: 'string', description: 'IANA time-zone identifier used for date formatting (default: browser timezone)' },
  headlineLines: { type: 'number', description: 'Max number of lines to show for the headline (default 1)' },
  bodyLines: { type: 'number', description: 'Max number of lines to show for the body text (default 3)' },
  showBodyText: { type: 'boolean', description: 'Hide body text. Defaults to true (shown). Pass false to hide.' },
  showAuthorDate: { type: 'boolean', description: 'Hide author and date in the meta row. Defaults to true (shown).' },
  showStats: { type: 'boolean', description: 'Hide view / like stats in the meta row. Defaults to true (shown).' },
  showComments: { type: 'boolean', description: 'Show the comments count in the stats row. @default true' },
  showShare: { type: 'boolean', description: 'Show a share icon-button on the card. @default false' },
  onShare: { type: '(item: INewsItem) => void', description: 'Called when the user clicks the share button', interfaceDefinition: NEWS_ITEM_DEF },
});

export const newsFeedItemProps = NEWS_FEED_ITEM_DEF.properties;

export const newsFeedProps = defineProps<INewsFeedProps>({
  items: { type: 'INewsFeedItem[]', required: true, description: 'Collection of news items to display', interfaceDefinition: NEWS_FEED_ITEM_DEF },
  layout: { type: "'grid' | 'list' | 'filmstrip' | 'marquee' | 'carousel' | 'mosaic' | 'feature' | 'masonry' | 'trending'", description: "Visual layout variant. @default 'grid'" },
  marqueeDirection: { type: "'vertical' | 'horizontal'", description: "Scroll direction for marquee layout. @default 'vertical'" },
  locale: { type: 'string', description: 'Locale string used for date formatting (default: browser locale)' },
  timeZone: { type: 'string', description: 'IANA time-zone identifier used for date formatting (default: system timezone)' },
  height: { type: 'number | string', description: 'Fixed height for the feed container. Makes container scrollable with overflow-y: auto.' },
  headlineLines: { type: 'number', description: 'Max number of lines for the headline in each card' },
  bodyLines: { type: 'number', description: 'Max number of lines for the body text in each card' },
  showCardSettings: { type: 'boolean', description: 'Show a settings gear button on every card for display customization. @default false' },
  showBodyText: { type: 'boolean', description: 'Hide body text. Defaults to true (shown). Pass false to hide.' },
  showAuthorDate: { type: 'boolean', description: 'Hide author and date in the meta row. Defaults to true (shown).' },
  showStats: { type: 'boolean', description: 'Hide view / like stats in the meta row. Defaults to true (shown).' },
  showComments: { type: 'boolean', description: 'Show the comments count on every card. @default true' },
  showShare: { type: 'boolean', description: 'Show a share icon-button on every card. @default false' },
  onShare: { type: '(item: INewsItem) => void', description: 'Called when the user clicks a card share button', interfaceDefinition: NEWS_ITEM_DEF },
  onClick: { type: '(ev: React.MouseEvent<HTMLDivElement>) => void', description: 'Custom click handler forwarded to every card' },
  draggable: { type: 'boolean', description: 'Enable drag-and-drop reordering of cards. Supported layouts: grid, list, masonry, feature. @default false' },
  onItemsReorder: { type: '(reorderedItems: INewsFeedItem[]) => void', description: 'Called after the user drops a card into a new position', interfaceDefinition: NEWS_FEED_ITEM_DEF },
});

/* ═══════════════════════════════════════════════
 * Teams
 * ═══════════════════════════════════════════════ */

export const teamsProps = defineProps<ITeamsProps>({
  teams: { type: 'ITeam[]', required: true, description: 'Array of team objects to display in the grid', interfaceDefinition: TEAM_DEF },
  isLoading: { type: 'boolean', description: 'When true and teams is empty, renders skeleton rows instead of the grid' },
  isLoadingMore: { type: 'boolean', description: 'When true, shows a spinner in the footer while additional rows are loading' },
  hasNextPage: { type: 'boolean', description: 'When true, enables infinite scroll and shows the Load More trigger row' },
  onLoadMore: { type: '() => void', description: 'Called when the user scrolls past the last row or clicks Load More' },
  onRowClick: { type: '(team: ITeam) => void', description: 'Called when the user clicks a row. Receives the full team object.', interfaceDefinition: TEAM_DEF },
  error: { type: 'string', description: 'Error message to display instead of the grid (e.g. after a failed fetch)' },
  virtualizedHeight: { type: 'number', description: 'Fixed pixel height for the virtual scroll container. @default 600' },
  className: { type: 'string', description: 'Additional CSS class applied to the root element' },
});

/* ═══════════════════════════════════════════════
 * User Groups
 * ═══════════════════════════════════════════════ */

export const userGroupsProps = defineProps<IUserGroupsProps>({
  groups: { type: 'IGroupMembership[]', required: true, description: 'Array of group membership objects to display in the grid', interfaceDefinition: GROUP_MEMBERSHIP_DEF },
  isLoading: { type: 'boolean', description: 'When true and groups is empty, renders skeleton rows instead of the grid' },
  isLoadingMore: { type: 'boolean', description: 'When true, shows a spinner in the footer while additional rows are loading' },
  hasNextPage: { type: 'boolean', description: 'When true, enables infinite-scroll and shows the Load More trigger row' },
  onLoadMore: { type: '() => void', description: 'Called when the user scrolls past the last row or clicks Load More' },
  onRowClick: { type: '(group: IGroupMembership) => void', description: 'Called when the user clicks a row. Receives the full group object.', interfaceDefinition: GROUP_MEMBERSHIP_DEF },
  error: { type: 'string', description: 'Error message to display instead of the grid (e.g. after a failed fetch)' },
  virtualizedHeight: { type: 'number', description: 'Fixed pixel height for the virtual scroll container. @default 600' },
  className: { type: 'string', description: 'Additional CSS class applied to the root element' },
});

export const newsTrendingFeedProps = defineProps<INewsTrendingFeedProps>({
  items: { type: 'INewsFeedItem[]', required: true, description: 'List of news items to display', interfaceDefinition: NEWS_FEED_ITEM_DEF },
  title: { type: 'string', description: 'Widget title (default: "Trending News")' },
  imageSize: { type: 'number', description: 'Size of the thumbnail square in px (default: 64)' },
  maxItems: { type: 'number', description: 'Limit how many items are shown (default: show all)' },
  onViewAll: { type: '() => void', description: 'Called when the "view all" arrow button is clicked' },
  locale: { type: 'string', description: 'Locale for date formatting (default: browser locale)' },
  timeZone: { type: 'string', description: 'IANA time-zone identifier for date formatting (default: browser TZ)' },
  className: { type: 'string', description: 'Optional CSS class applied to the root card' },
  height: { type: 'number | string', description: 'Fixed height for the scrollable list area (e.g. 400 or "50vh"). When set the list scrolls vertically when items overflow.' },
});

/* ═══════════════════════════════════════════════
 * CloudDrive
 * ═══════════════════════════════════════════════ */

export const cloudDriveProps = defineProps<ICloudDriveProps>({
  driveInfo: { type: 'ICloudDriveInfo | null', description: 'Drive information object. All data fetching is the consumer\'s responsibility.', interfaceDefinition: CLOUD_DRIVE_INFO_DEF },
  isLoading: { type: 'boolean', description: 'When true and driveInfo is not set, renders animated skeleton placeholders' },
  error: { type: 'string', description: 'Error message to display instead of the component (e.g. after a failed fetch)' },
  onRetry: { type: '() => void', description: 'Called when the user clicks the Retry button in the error state' },
  onOpen: { type: '() => void', description: 'Called when the user clicks the open-drive button. Falls back to window.open(driveInfo.webUrl) when omitted.' },
  openLabel: { type: 'string', description: 'Label for the open-drive action button. Defaults to "Open Drive".' },
  theme: { type: 'Theme', description: 'Fluent UI theme forwarded to the storage chart for consistent colours.' },
  className: { type: 'string', description: 'Additional CSS class applied to the root element' },
});

/* ═══════════════════════════════════════════════
 * SPFilePicker
 *   Uses the BaseComponentContext supplied by SPFxControlsProvider to acquire
 *   SharePoint tokens through aadTokenProviderFactory.
 * ═══════════════════════════════════════════════ */

export const spFilePickerProps = definePropsUntyped({
  baseUrl: { type: 'string', description: 'SharePoint web URL used as picker host and token resource. Defaults to context.pageContext.web.absoluteUrl.' },
  entry: { type: 'ISPFilePickerEntry', description: 'Picker entry point ({ sharePoint: {} } or { oneDrive: {} }). Defaults to { sharePoint: {} }.' },
  selectionMode: { type: "'single' | 'multiple' | 'pick'", description: 'Selection mode. Defaults to "single".' },
  itemsMode: { type: "'files' | 'folders' | 'all'", description: 'Kind of items that can be picked. Defaults to "files".' },
  fileTypes: { type: 'string[]', description: "Allowed file extensions without the dot, e.g. ['docx', 'pdf']." },
  locale: { type: 'string', description: 'Locale / LCID for the picker UI. Defaults to "en-us".' },
  authMode: { type: "'cookie' | 'token'", description: 'Authentication mode. Defaults to "token"; use "cookie" only for the popup window target.' },
  app: { type: 'string', description: 'Optional hosting app identifier passed to the picker.' },
  scenario: { type: 'string', description: 'Optional picker scenario passed to the picker.' },
  target: { type: "'iframe' | 'window'", description: 'Where the picker is hosted. Defaults to "iframe" (rendered in a dialog).' },
  getToken: { type: '(resource: string) => Promise<string>', description: 'Optional token override. When omitted, the native SPFx context acquires a token through aadTokenProviderFactory.' },
  onPicked: { type: '(items: ISPFilePickerItem[]) => void', required: true, description: 'Fired with the picked items when the user confirms a selection.' },
  onCancel: { type: '() => void', description: 'Fired when the picker is cancelled / closed without a selection.' },
  onError: { type: '(error: ISPFilePickerError) => void', description: 'Fired when an error occurs during the picker workflow.' },
  trigger: { type: 'ReactElement<ISPFilePickerTriggerProps>', description: 'Custom interactive trigger element. Replaces the default button and preserves its own click handler.' },
  buttonText: { type: 'string', description: 'Text for the default trigger button. Defaults to "Select from SharePoint".' },
  dialogTitle: { type: 'string', description: 'Accessible title applied to the picker iframe. Defaults to "Select a file".' },
  disabled: { type: 'boolean', description: 'Disable the trigger.' },
  dialogWidth: { type: 'number', description: 'Dialog width in px (iframe target). Defaults to 1080.' },
  dialogHeight: { type: 'number', description: 'Dialog / iframe height in px (iframe target). Defaults to 680.' },
  className: { type: 'string', description: 'Additional CSS class applied to the trigger element.' },
});

/* ═══════════════════════════════════════════════
 * MyLicenses
 * ═══════════════════════════════════════════════ */

export const myLicensesProps = defineProps<IMyLicensesProps>({
  licenses: { type: 'ILicense[]', description: 'Array of license items to display. Fully generic — pass any license type (Microsoft 365, Adobe, GitHub, custom SaaS, etc.).', interfaceDefinition: LICENSE_DEF },
  isLoading: { type: 'boolean', description: 'When true and licenses is empty, renders animated skeleton placeholders.' },
  error: { type: 'string', description: 'Error message to display instead of the list (e.g. after a failed fetch).' },
  onRetry: { type: '() => void', description: 'Called when the user clicks the Retry button in the error state.' },
  noItemsMessage: { type: 'string', description: 'Message shown when licenses is an empty array and isLoading is false. Default: "No licenses found."' },
  onRowClick: { type: '(item: ILicense) => void', description: 'Called when the user clicks a license row.', interfaceDefinition: LICENSE_DEF },
  defaultVisibleColumnIds: { type: 'string[]', description: 'Column IDs visible on first render. Defaults to all license columns.' },
  enableInfiniteScroll: { type: 'boolean', description: 'Enables loading additional licenses near the end of the list.' },
  onLoadMore: { type: '() => void', description: 'Called when the list needs another page and infinite scrolling is enabled.' },
  hasNextPage: { type: 'boolean', description: 'Whether another page of licenses is available.' },
  isLoadingMore: { type: 'boolean', description: 'Shows the incremental loading state while the next page is fetched.' },
  virtualizedHeight: { type: 'number', description: 'Fixed height of the virtualized list in pixels.' },
  showColumnSelector: { type: 'boolean', description: 'Shows the column visibility menu. Default: false.' },
  className: { type: 'string', description: 'Additional CSS class applied to the root container.' },
  style: { type: 'React.CSSProperties', description: 'Inline styles applied to the root container.' },
});

const RECENTLY_USED_RESOURCE_VISUALIZATION_DEF: IInterfaceDefinition = {
  name: 'IRecentlyUsedResourceVisualization',
  properties: [
    { name: 'type', type: 'string', description: 'Graph resource visualization type used for file-type icon detection.' },
    { name: 'mediaType', type: 'string', description: 'Graph media type used for file-type icon detection.' },
    { name: 'title', type: 'string', description: 'Graph title fallback used by icon detection.' },
    { name: 'containerWebUrl', type: 'string', description: 'URL of the containing site or library.' },
    { name: 'containerDisplayName', type: 'string', description: 'Display name of the containing site or library.' },
  ],
};

const RECENTLY_USED_RESOURCE_REFERENCE_DEF: IInterfaceDefinition = {
  name: 'IRecentlyUsedResourceReference',
  properties: [
    { name: 'type', type: 'string', description: 'Graph resource reference type, such as microsoft.graph.site.' },
    { name: 'webUrl', type: 'string', description: 'Graph web URL for the underlying resource.' },
  ],
};

const RECENTLY_USED_ITEM_DEF: IInterfaceDefinition = {
  name: 'IRecentlyUsedItem',
  properties: defineProps<IRecentlyUsedItem>({
    id: { type: 'string', description: 'Optional stable identifier for the item.' },
    title: { type: 'string', required: true, description: 'Primary title shown in the row header.' },
    subtitle: { type: 'string', description: 'Optional secondary line, such as library, site, or source.' },
    iconUrl: { type: 'string', description: 'Consumer-supplied icon URL, data URI, or SVG string.' },
    type: { type: 'string', description: 'Semantic type used for file-type icon inference, such as word, excel, spsite, pdf, or image.' },
    mediaType: { type: 'string', description: 'MIME type used for file-type icon inference.' },
    resourceType: { type: 'string', description: 'External source resource type used as an icon inference hint.' },
    fileName: { type: 'string', description: 'Optional file name used when title is not the actual file name.' },
    resourceVisualization: { type: 'IRecentlyUsedResourceVisualization', description: 'Graph-style visualization metadata for richer type detection.', interfaceDefinition: RECENTLY_USED_RESOURCE_VISUALIZATION_DEF },
    resourceReference: { type: 'IRecentlyUsedResourceReference', description: 'Graph-style reference metadata for richer type detection and navigation.', interfaceDefinition: RECENTLY_USED_RESOURCE_REFERENCE_DEF },
    url: { type: 'string', description: 'URL opened by the built-in row click behavior when onItemClick is omitted.' },
    lastAccessedDateTime: { type: 'string', description: 'ISO date-time string shown as the last accessed date.' },
  }),
};

const RECENTLY_SHARED_USER_DEF: IInterfaceDefinition = {
  name: 'IRecentlySharedUser',
  properties: defineProps<IRecentlySharedUser>({
    id: { type: 'string', description: 'Optional stable user identifier.' },
    displayName: { type: 'string', required: true, description: 'Display name used for avatar initials and tooltips.' },
    imageUrl: { type: 'string', description: 'Optional profile photo URL.' },
  }),
};

const RECENTLY_SHARED_ITEM_DEF: IInterfaceDefinition = {
  name: 'IRecentlySharedItem',
  properties: defineProps<IRecentlySharedItem>({
    id: { type: 'string', description: 'Optional stable identifier for the item.' },
    title: { type: 'string', required: true, description: 'Primary title shown in the row header.' },
    subtitle: { type: 'string', description: 'Optional secondary line, such as container name, site, or source.' },
    iconUrl: { type: 'string', description: 'Consumer-supplied file-type icon URL, data URI, or SVG string.' },
    url: { type: 'string', description: 'URL opened by the built-in row click behavior when onItemClick is omitted.' },
    lastSharedDateTime: { type: 'string', description: 'ISO date-time string shown as the shared date.' },
    sharedBy: { type: 'string', description: 'Display name of the person who shared the item.' },
    sharedWith: { type: 'IRecentlySharedUser[]', description: 'Users rendered in the default AvatarGroup or custom renderAvatar callback.', interfaceDefinition: RECENTLY_SHARED_USER_DEF },
  }),
};

const TRENDING_ITEM_DEF: IInterfaceDefinition = {
  name: 'ITrendingItem',
  properties: defineProps<ITrendingItem>({
    id: { type: 'string', description: 'Optional stable identifier for the item.' },
    title: { type: 'string', required: true, description: 'Primary title shown in the row header.' },
    type: { type: 'string', description: 'Document or resource type label, such as xlsx, docx, or Site.' },
    containerName: { type: 'string', description: 'Container, site, or other secondary label.' },
    iconUrl: { type: 'string', description: 'Consumer-supplied file-type icon URL, data URI, or SVG string.' },
    url: { type: 'string', description: 'URL opened by the built-in row click behavior when onItemClick is omitted.' },
    weight: { type: 'number', description: 'Trending weight or score. Displayed when showTrendingScore is true.' },
  }),
};

export const recentlyUsedInsightsProps = defineProps<IRecentlyUsedInsightsProps>({
  items: { type: 'IRecentlyUsedItem[]', description: 'Array of recently used items to display. Fully generic — map from any source (Graph, SharePoint Search, REST API, etc.).', interfaceDefinition: RECENTLY_USED_ITEM_DEF },
  isLoading: { type: 'boolean', description: 'When true and items is empty, renders the initial skeleton state.' },
  isLoadingMore: { type: 'boolean', description: 'Shows the incremental loader while onLoadMore is fetching the next page.' },
  error: { type: 'string', description: 'Error message to display instead of the list (e.g. after a failed fetch). Shows a Retry button when onRetry is also provided.' },
  onRetry: { type: '() => void', description: 'Called when the user clicks the Retry button in the error state.' },
  title: { type: 'string', description: 'Optional heading shown above the list.' },
  hasNextPage: { type: 'boolean', description: 'When true, enables infinite scroll and keeps the end-of-list loader active.' },
  onLoadMore: { type: '() => void', description: 'Called when the user scrolls near the end of the virtualized list.' },
  virtualizedHeight: { type: 'number', description: 'Fixed pixel height for the scrollable virtualized list. Default: 600.' },
  onItemClick: { type: '(item: IRecentlyUsedItem) => void', description: 'Called when the user clicks a row. When omitted, items with a url prop open in a new tab automatically.', interfaceDefinition: RECENTLY_USED_ITEM_DEF },
  noItemsMessage: { type: 'string', description: 'Message shown when items is an empty array and isLoading is false. Default: "No recently used items."' },
  skeletonCount: { type: 'number', description: 'Number of skeleton cards to show while loading. Default: 6.' },
  locale: { type: 'string', description: 'Locale used when formatting access dates. Default: navigator.language.' },
  timeZone: { type: 'string', description: 'IANA timezone used when formatting access dates. Default: the browser timezone.' },
  virtualizedItemSize: { type: 'number', description: 'Estimated row height for virtualization. Default: 75.' },
  className: { type: 'string', description: 'Additional CSS class applied to the root container.' },
  style: { type: 'React.CSSProperties', description: 'Inline styles applied to the root container.' },
});

export const recentlySharedInsightsProps = defineProps<IRecentlySharedInsightsProps>({
  items: { type: 'IRecentlySharedItem[]', description: 'Array of recently shared items to display. Fully generic — map from any source (Graph sharedInsights, SharePoint Search, REST API, etc.).', interfaceDefinition: RECENTLY_SHARED_ITEM_DEF },
  isLoading: { type: 'boolean', description: 'When true, renders the initial skeleton state.' },
  isLoadingMore: { type: 'boolean', description: 'Shows the incremental loader while onLoadMore is fetching the next page.' },
  error: { type: 'string', description: 'Error message to display instead of the list. Shows a Retry button when onRetry is also provided.' },
  onRetry: { type: '() => void', description: 'Called when the user clicks the Retry button in the error state.' },
  title: { type: 'string', description: 'Optional heading shown above the list.' },
  hasNextPage: { type: 'boolean', description: 'When true, enables infinite scroll and keeps the end-of-list loader active.' },
  onLoadMore: { type: '() => void', description: 'Called when the user scrolls near the end of the virtualized list.' },
  virtualizedHeight: { type: 'number', description: 'Fixed pixel height for the scrollable virtualized list. Default: 600.' },
  onItemClick: { type: '(item: IRecentlySharedItem) => void', description: 'Called when the user clicks a row. When omitted, items with a url prop open in a new tab automatically.', interfaceDefinition: RECENTLY_SHARED_ITEM_DEF },
  noItemsMessage: { type: 'string', description: 'Message shown when items is an empty array and isLoading is false. Default: "No recently shared items."' },
  skeletonCount: { type: 'number', description: 'Number of skeleton cards to show while loading. Default: 6.' },
  renderAvatar: { type: '(user: IRecentlySharedUser, index: number) => React.ReactNode', description: 'Custom render function for each avatar in the sharedWith list. Return any ReactNode. When omitted, a default Fluent UI AvatarGroupItem is rendered.', interfaceDefinition: RECENTLY_SHARED_USER_DEF },
  maxAvatars: { type: 'number', description: 'Maximum number of avatars to show inline before an overflow count badge. Default: 5.' },
  locale: { type: 'string', description: 'Locale used when formatting shared dates. Default: navigator.language.' },
  timeZone: { type: 'string', description: 'IANA timezone used when formatting shared dates. Default: the browser timezone.' },
  virtualizedItemSize: { type: 'number', description: 'Estimated row height for virtualization. Default: 100.' },
  className: { type: 'string', description: 'Additional CSS class applied to the root container.' },
  style: { type: 'React.CSSProperties', description: 'Inline styles applied to the root container.' },
});

export const trendingInsightsProps = defineProps<ITrendingInsightsProps>({
  items: { type: 'ITrendingItem[]', description: 'Array of trending items to display. Fully generic — map from any source (Graph trendingInsights, SharePoint Search, REST API, etc.).', interfaceDefinition: TRENDING_ITEM_DEF },
  isLoading: { type: 'boolean', description: 'When true, renders the initial skeleton state.' },
  isLoadingMore: { type: 'boolean', description: 'Shows the incremental loader while onLoadMore is fetching the next page.' },
  error: { type: 'string', description: 'Error message to display instead of the list. Shows a Retry button when onRetry is also provided. Uses an info-level banner.' },
  onRetry: { type: '() => void', description: 'Called when the user clicks the Retry button in the error state.' },
  title: { type: 'string', description: 'Optional heading shown above the list.' },
  hasNextPage: { type: 'boolean', description: 'When true, enables infinite scroll and keeps the end-of-list loader active.' },
  onLoadMore: { type: '() => void', description: 'Called when the user scrolls near the end of the virtualized list.' },
  virtualizedHeight: { type: 'number', description: 'Fixed pixel height for the scrollable virtualized list. Default: 600.' },
  onItemClick: { type: '(item: ITrendingItem) => void', description: 'Called when the user clicks a row. When omitted, items with a url prop open in a new tab automatically.', interfaceDefinition: TRENDING_ITEM_DEF },
  noItemsMessage: { type: 'string', description: 'Message shown when items is an empty array and isLoading is false. Default: "No trending items."' },
  skeletonCount: { type: 'number', description: 'Number of skeleton cards to show while loading. Default: 6.' },
  showTrendingScore: { type: 'boolean', description: 'When true, displays "Trending score: X" below the subtitle for each item that has a weight. Default: false.' },
  virtualizedItemSize: { type: 'number', description: 'Estimated row height for virtualization. Default: 72.' },
  className: { type: 'string', description: 'Additional CSS class applied to the root container.' },
  style: { type: 'React.CSSProperties', description: 'Inline styles applied to the root element.' },
});

const EMAIL_ADDRESS_DEF: IInterfaceDefinition = {
  name: 'IEmailAddress',
  properties: defineProps<IEmailAddress>({
    name: { type: 'string', description: 'Display name of the sender or recipient.' },
    address: { type: 'string', required: true, description: 'Raw SMTP address.' },
    imageUrl: { type: 'string', description: 'URL for the person profile picture or avatar thumbnail.' },
  }),
};

const EMAIL_ATTACHMENT_DEF: IInterfaceDefinition = {
  name: 'IEmailAttachment',
  properties: defineProps<IEmailAttachment>({
    id: { type: 'string', description: 'Unique attachment identifier returned by the provider.' },
    name: { type: 'string', required: true, description: 'File name, such as report.xlsx or logo.png.' },
    contentType: { type: 'string', description: 'MIME type, such as image/png or application/pdf.' },
    size: { type: 'number', description: 'File size in bytes.' },
    contentBytes: { type: 'string', description: 'Base64-encoded file content, used for inline image resolution.' },
    contentId: { type: 'string', description: 'Content-ID value used in cid: HTML image references.' },
    isInline: { type: 'boolean', description: 'True when the attachment is embedded inside the HTML body.' },
  }),
};

const EMAIL_ITEM_DEF: IInterfaceDefinition = {
  name: 'IEmailItem',
  properties: defineProps<IEmailItem>({
    id: { type: 'string', description: 'Provider-specific unique message identifier.' },
    subject: { type: 'string', description: 'Subject line. When absent, the card renders "(no subject)".' },
    preview: { type: 'string', description: 'Plain-text preview or snippet shown in the card.' },
    body: { type: 'string', description: 'Full message body, either HTML or plain text.' },
    bodyType: { type: "'html' | 'text'", description: 'Body content format. Defaults to html.' },
    from: { type: 'IEmailAddress', description: 'Sender address.', interfaceDefinition: EMAIL_ADDRESS_DEF },
    toRecipients: { type: 'IEmailAddress[]', description: 'Primary To recipients.', interfaceDefinition: EMAIL_ADDRESS_DEF },
    ccRecipients: { type: 'IEmailAddress[]', description: 'CC recipients.', interfaceDefinition: EMAIL_ADDRESS_DEF },
    bccRecipients: { type: 'IEmailAddress[]', description: 'BCC recipients.', interfaceDefinition: EMAIL_ADDRESS_DEF },
    replyTo: { type: 'IEmailAddress[]', description: 'Reply-To override addresses.', interfaceDefinition: EMAIL_ADDRESS_DEF },
    receivedDateTime: { type: 'string | Date', description: 'When the message arrived in the inbox.' },
    sentDateTime: { type: 'string | Date', description: 'When the message was submitted.' },
    isRead: { type: 'boolean', description: 'False renders unread treatment. Default: false.' },
    isDraft: { type: 'boolean', description: 'True when the message is a draft.' },
    isReply: { type: 'boolean', description: 'True when the message is a reply.' },
    isForward: { type: 'boolean', description: 'True when the message was forwarded.' },
    flagStatus: { type: "'notFlagged' | 'flagged' | 'complete'", description: 'Follow-up flag status.' },
    hasAttachments: { type: 'boolean', description: 'Quick indicator for showing the paperclip icon.' },
    attachments: { type: 'IEmailAttachment[]', description: 'Full attachment list, including inline images.', interfaceDefinition: EMAIL_ATTACHMENT_DEF },
    importance: { type: "'low' | 'normal' | 'high'", description: 'Message importance or priority level.' },
    categories: { type: 'string[]', description: 'User-defined category or tag labels.' },
    conversationId: { type: 'string', description: 'Conversation or thread identifier.' },
    internetMessageId: { type: 'string', description: 'RFC 2822 Internet Message-ID header value.' },
    webLink: { type: 'string', description: 'Deep-link URL to open the message in the web client.' },
  }),
};

const TASK_ASSIGNEE_DEF: IInterfaceDefinition = {
  name: 'ITaskAssignee',
  properties: defineProps<ITaskAssignee>({
    id: { type: 'string', required: true, description: 'Unique identifier for the person.' },
    displayName: { type: 'string', description: 'Display name shown in the avatar or tooltip.' },
    imageUrl: { type: 'string', description: 'Profile photo URL. When omitted, the Avatar shows initials.' },
  }),
};

const TASK_CHECKLIST_ITEM_DEF: IInterfaceDefinition = {
  name: 'ITaskChecklistItem',
  properties: defineProps<ITaskChecklistItem>({
    id: { type: 'string', required: true, description: "Unique identifier within the task checklist." },
    title: { type: 'string', required: true, description: 'Text or label for this checklist item.' },
    isChecked: { type: 'boolean', required: true, description: 'Whether this checklist item has been checked off.' },
    orderHint: { type: 'string', description: 'Optional sort hint, commonly used by Planner.' },
  }),
};

const TASK_ATTACHMENT_DEF: IInterfaceDefinition = {
  name: 'ITaskAttachment',
  properties: defineProps<ITaskAttachment>({
    id: { type: 'string', description: 'Attachment identifier.' },
    name: { type: 'string', description: 'File or resource display name.' },
    url: { type: 'string', description: 'URL to open or download the attachment.' },
  }),
};

const TASK_ITEM_DEF: IInterfaceDefinition = {
  name: 'ITaskItem',
  properties: defineProps<ITaskItem>({
    id: { type: 'string', required: true, description: 'Unique task identifier.' },
    title: { type: 'string', required: true, description: 'Task title or subject.' },
    notes: { type: 'string', description: 'Rich or plain-text description / notes body.' },
    status: { type: "'notStarted' | 'inProgress' | 'completed' | 'deferred' | 'waitingOnOthers'", description: 'Completion or workflow status.' },
    priority: { type: "'low' | 'normal' | 'important' | 'urgent'", description: 'Task priority.' },
    percentComplete: { type: 'number', description: 'Percentage complete from 0 to 100.' },
    dueDateTime: { type: 'Date | string', description: 'When the task is due.' },
    startDateTime: { type: 'Date | string', description: 'When work on the task started or is scheduled to start.' },
    completedDateTime: { type: 'Date | string', description: 'When the task was completed.' },
    createdDateTime: { type: 'Date | string', description: 'When the task was created.' },
    assignees: { type: 'ITaskAssignee[]', description: 'People assigned to this task.', interfaceDefinition: TASK_ASSIGNEE_DEF },
    checklist: { type: 'ITaskChecklistItem[]', description: 'Checklist sub-items.', interfaceDefinition: TASK_CHECKLIST_ITEM_DEF },
    categories: { type: 'string[]', description: 'Category or label tags.' },
    isImportant: { type: 'boolean', description: 'True when the task has been starred or marked important.' },
    isMyDay: { type: 'boolean', description: 'True when the task is in the Microsoft To Do My Day list.' },
    hasRecurrence: { type: 'boolean', description: 'True when the task has an active recurrence rule.' },
    hasReminder: { type: 'boolean', description: 'True when a reminder is set for this task.' },
    hasAttachments: { type: 'boolean', description: 'Quick flag for showing the paperclip icon.' },
    attachments: { type: 'ITaskAttachment[]', description: 'Full attachment list.', interfaceDefinition: TASK_ATTACHMENT_DEF },
    bucketName: { type: 'string', description: 'Planner bucket the task belongs to.' },
    planName: { type: 'string', description: 'Planner plan the task belongs to.' },
    listName: { type: 'string', description: 'Microsoft To Do list the task belongs to.' },
    webUrl: { type: 'string', description: 'URL to open the task in its native app.' },
    source: { type: 'TaskSource', description: 'Originating task management system, such as planner, todo, github, jira, asana, trello, or devops.' },
  }),
};

export const emailCardProps = defineProps<IEmailCardProps>({
  item: { type: 'IEmailItem', description: 'The email item to display. Maps directly from MS Graph /me/messages or any IEmailItem-compatible source.', required: true, interfaceDefinition: EMAIL_ITEM_DEF },
  isSelected: { type: 'boolean', description: 'When true, the card is visually highlighted with a brand-coloured border and background.' },
  onClick: { type: '(item: IEmailItem) => boolean', description: 'Called when the card body is clicked. Return true to select the card.', interfaceDefinition: EMAIL_ITEM_DEF },
  onOpen: { type: '(item: IEmailItem) => void', description: 'Custom subject-click handler. Overrides the built-in webLink behaviour.', interfaceDefinition: EMAIL_ITEM_DEF },
  onFlagToggle: { type: '(item: IEmailItem) => void', description: 'When provided, a flag icon is shown that toggles between notFlagged and flagged on click.', interfaceDefinition: EMAIL_ITEM_DEF },
  onRenderAvatar: { type: "(from: IEmailItem['from'], displayName: string) => React.ReactNode", description: 'Custom avatar renderer. Receives the sender address and resolved display name.', interfaceDefinition: EMAIL_ADDRESS_DEF },
  showPreview: { type: 'boolean', description: 'Whether to show the 2-line body preview below the subject. Default: true.' },
  showCategories: { type: 'boolean', description: 'Whether to show category tag chips below the preview. Default: true.' },
  locale: { type: 'string', description: 'Locale used for date formatting. Default: browser locale.' },
  timeZone: { type: 'string', description: 'IANA timezone used for email date formatting. Default: browser timezone.' },
  dateFormatter: { type: '(date: Date) => string', description: 'Custom date formatter that overrides the built-in locale/timeZone formatter. Default: same-day → time, within 7 days → weekday, older → short date.' },
  className: { type: 'string', description: 'Additional CSS class applied to the root card.' },
});

export const emailListProps = defineProps<IEmailListProps>({
  items: { type: 'IEmailItem[]', required: true, description: 'Items to render. Append new pages to trigger incremental re-renders without resetting scroll.', interfaceDefinition: EMAIL_ITEM_DEF },
  selectedId: { type: 'string', description: 'ID of the currently selected item. The matching card receives a brand-coloured highlight.' },
  onClick: { type: '(item: IEmailItem) => boolean', description: 'Called when the user clicks a card body. Return true to select the card.', interfaceDefinition: EMAIL_ITEM_DEF },
  onOpen: { type: '(item: IEmailItem) => void', description: 'Custom subject-click handler forwarded to each EmailCard.', interfaceDefinition: EMAIL_ITEM_DEF },
  onFlagToggle: { type: '(item: IEmailItem) => void', description: 'Called when the user toggles the flag icon on a card.', interfaceDefinition: EMAIL_ITEM_DEF },
  isLoadingData: { type: 'boolean', description: 'Show loading state for the initial fetch (replaces the list entirely). Default: false.' },
  isLoadingDataMessage: { type: 'string', description: 'Text shown next to the spinner when isLoadingData is true and no loadingSkeleton is provided.' },
  loadingSkeleton: { type: 'React.ReactNode', description: 'Custom skeleton component shown while isLoadingData is true.' },
  enableInfiniteScroll: { type: 'boolean', description: 'Enable scroll-based infinite loading. Default: false.' },
  onLoadMore: { type: '() => void', description: 'Called when the user scrolls past 80% of the container. If the first page does not fill a fixed-height container, EmailList calls it until the list can scroll or hasNextPage is false.' },
  hasNextPage: { type: 'boolean', description: 'Whether more pages are available. Default: false.' },
  isLoadingMore: { type: 'boolean', description: 'Whether a subsequent page is currently being fetched. Shows skeleton cards below the list. Default: false.' },
  skeletonCount: { type: 'number', description: 'Number of skeleton placeholder cards shown when isLoadingMore is true. Default: 3.' },
  noItemsMessage: { type: 'string | React.ReactNode', description: 'Content rendered when items is empty and the list is not loading. Defaults to a "No emails" message with an icon.' },
  onRenderAvatar: { type: "(from: IEmailItem['from'], displayName: string) => React.ReactNode", description: 'Custom avatar renderer forwarded to every EmailCard.', interfaceDefinition: EMAIL_ADDRESS_DEF },
  showPreview: { type: 'boolean', description: 'Show the preview text on every card. Default: true.' },
  showCategories: { type: 'boolean', description: 'Show category chips on every card. Default: true.' },
  locale: { type: 'string', description: 'Locale used for date formatting on every card. Default: browser locale.' },
  timeZone: { type: 'string', description: 'IANA timezone used for email date formatting on every card. Default: browser timezone.' },
  dateFormatter: { type: '(date: Date) => string', description: 'Custom date formatter forwarded to every EmailCard. Overrides the built-in locale/timeZone formatter.' },
  virtualizedHeight: { type: 'number | string', description: 'Fixed height for the scroll container. Required for infinite scroll.' },
  className: { type: 'string', description: 'Additional CSS class applied to the scroll container.' },
  style: { type: 'React.CSSProperties', description: 'Inline styles applied to the scroll container.' },
});

export const taskCardProps = defineProps<ITaskCardProps>({
  item: { type: 'ITaskItem', required: true, description: 'The task item to display.', interfaceDefinition: TASK_ITEM_DEF },
  isSelected: { type: 'boolean', description: 'Visually highlights the card with a brand-coloured border.' },
  onClick: { type: '(item: ITaskItem) => void', description: 'Called when the card is clicked.', interfaceDefinition: TASK_ITEM_DEF },
  onToggleComplete: { type: '(item: ITaskItem) => void', description: 'Called when the completion toggle is clicked. Renders a checkmark button when provided.', interfaceDefinition: TASK_ITEM_DEF },
  showNotes: { type: 'boolean', description: 'Show the 2-line notes preview below the title. Default: false.' },
  showCategories: { type: 'boolean', description: 'Show category tag pills. Default: false.' },
  showAssignees: { type: 'boolean', description: 'Show assignee avatar stack (max 3 + overflow). Default: false.' },
  showChecklistProgress: { type: 'boolean', description: 'Show a progress bar representing checked / total checklist items. Default: false.' },
  onRenderAssignee: { type: '(assignee: ITaskAssignee, label: string) => React.ReactNode', description: 'Custom renderer for each assignee avatar.', interfaceDefinition: TASK_ASSIGNEE_DEF },
  dateFormatter: { type: '(date: Date) => string', description: 'Custom due-date formatter. Default: Today / Yesterday / Tomorrow / weekday / short date.' },
  className: { type: 'string', description: 'Additional CSS class applied to the root card.' },
  style: { type: 'React.CSSProperties', description: 'Inline styles applied to the root card.' },
});

export const taskListProps = defineProps<ITaskListProps>({
  items: { type: 'ITaskItem[]', required: true, description: 'Task items to render. Append new pages for infinite scroll without resetting scroll position.', interfaceDefinition: TASK_ITEM_DEF },
  selectedId: { type: 'string', description: 'ID of the currently selected item.' },
  onClick: { type: '(item: ITaskItem) => void', description: 'Called when a card is clicked.', interfaceDefinition: TASK_ITEM_DEF },
  onToggleComplete: { type: '(item: ITaskItem) => void', description: 'Called when the completion toggle is clicked on a card.', interfaceDefinition: TASK_ITEM_DEF },
  isLoadingData: { type: 'boolean', description: 'Show full loading state (spinner/skeleton) while initial data is being fetched. Default: false.' },
  isLoadingDataMessage: { type: 'string', description: 'Text shown next to the spinner when isLoadingData is true.' },
  loadingSkeleton: { type: 'React.ReactNode', description: 'Custom skeleton shown while isLoadingData is true.' },
  enableInfiniteScroll: { type: 'boolean', description: 'Enable scroll-based infinite loading. Default: false.' },
  onLoadMore: { type: '() => void', description: 'Called when the user scrolls past 80% of the container height. Requires enableInfiniteScroll.' },
  hasNextPage: { type: 'boolean', description: 'Whether more pages are available. Default: false.' },
  isLoadingMore: { type: 'boolean', description: 'Whether a subsequent page is being fetched. Shows TaskCardSkeleton rows below the list. Default: false.' },
  skeletonCount: { type: 'number', description: 'Number of skeleton rows shown when isLoadingMore is true. Default: 3.' },
  noItemsMessage: { type: 'string | React.ReactNode', description: 'Content shown when items is empty and not loading. Defaults to a "No tasks" message with an icon.' },
  showNotes: { type: 'boolean', description: 'Show notes preview on every card. Default: false.' },
  showCategories: { type: 'boolean', description: 'Show category pills on every card. Default: false.' },
  showAssignees: { type: 'boolean', description: 'Show assignee avatars on every card. Default: false.' },
  showChecklistProgress: { type: 'boolean', description: 'Show checklist progress bar on every card. Default: false.' },
  onRenderAssignee: { type: '(assignee: ITaskAssignee, label: string) => React.ReactNode', description: 'Custom assignee avatar renderer forwarded to every TaskCard.', interfaceDefinition: TASK_ASSIGNEE_DEF },
  dateFormatter: { type: '(date: Date) => string', description: 'Custom date formatter forwarded to every TaskCard.' },
  virtualizedHeight: { type: 'number | string', description: 'Fixed height for the scroll container (px or CSS string). Required for infinite scroll.' },
  className: { type: 'string', description: 'Additional CSS class applied to the scroll container.' },
  style: { type: 'React.CSSProperties', description: 'Inline styles applied to the scroll container.' },
});

const TEAM_MEMBER_DEF: IInterfaceDefinition = {
  name: 'ITeamMember',
  properties: [
    { name: 'id', type: 'string', required: true, description: 'Unique identifier (Graph object ID).' },
    { name: 'displayName', type: 'string', description: 'Full display name.' },
    { name: 'jobTitle', type: 'string', description: 'Job title.' },
    { name: 'mail', type: 'string', description: 'Primary SMTP email address.' },
    { name: 'userPrincipalName', type: 'string', description: 'User principal name (usually email-format).' },
    { name: 'department', type: 'string', description: 'Department name.' },
    { name: 'officeLocation', type: 'string', description: 'Office / work location.' },
    { name: 'mobilePhone', type: 'string', description: 'Mobile phone number.' },
    { name: 'businessPhones', type: 'string[]', description: 'Business phone numbers.' },
    { name: 'imageUrl', type: 'string', description: "URL to the user's profile photo." },
  ],
};

const MEMBER_CARD_HEADER_DEF: IInterfaceDefinition = {
  name: 'IMemberCardHeaderProps',
  properties: [
    { name: 'userId', type: 'string', required: true, description: 'Unique user identifier passed to the avatar (Graph ID, UPN, or email).' },
    { name: 'displayName', type: 'string', description: 'Full display name shown below the avatar.' },
    { name: 'jobTitle', type: 'string', description: 'Job title shown as secondary text.' },
    { name: 'avatarSize', type: 'number', description: 'Avatar size in pixels — 48 for peers/reports, 56 for the focal user.' },
    { name: 'countLabel', type: 'string', description: 'Optional count label shown inline after the name, e.g. "(400)".' },
  ],
};

export const organizationChartProps = defineProps<IOrganizationChartProps>({
  people: { type: 'IPerson[]', description: 'Local directory in static mode. Each person’s managerId links them to a manager in the directory.' },
  startUserId: { type: 'string', description: 'Default person to focus when opening the chart or returning to its default view.' },
  initialUserId: { type: 'string', description: 'Overrides the starting focus on the first load.' },
  showManagerChain: { type: 'boolean', description: 'Show the manager chain above the selected person. Defaults to true.' },
  showPeers: { type: 'boolean', description: 'Show colleagues who report to the same manager. Defaults to true.' },
  showPicker: { type: 'boolean', description: 'Show the employee picker in static or Graph mode. Defaults to true.' },
  defaultPageSize: { type: 'number', description: 'Page size for direct reports and peers. Defaults to 20.' },
  onUserSelect: { type: '(person: IPerson | undefined) => void', description: 'Called when the chart’s focal person changes.' },
  renderPersonCard: { type: '(person: IPerson) => React.ReactNode', description: 'Customize the person cards rendered for the focal person and manager chain.' },
  context: { type: 'BaseComponentContext', description: 'SPFx context for loading the organization from Microsoft Graph.' },
  loadData: { type: 'IOrganizationChartDataCallbacks', description: 'Supply custom loaders for people and reporting relationships.' },
});

export const companyDirectoryProps = definePropsUntyped({
  title: { type: 'string', required: true, description: 'Title of the directory (properties-pane metadata).' },
  context: { type: 'IAppGlobalContext', required: true, description: 'SPFx context. The control wraps it with the loose page-context shape shared with OrganizationChart and reads custom.spfxContext for Graph calls.' },
  theme: { type: 'Theme', required: true, description: 'Fluent UI theme forwarded to the control host state.' },
  containerHeight: { type: 'number', required: true, description: 'Height, in pixels, of the directory container.' },
});

export const myTeamProps = defineProps<IMyTeamProps>({
  currentUser: { type: 'ITeamMember', description: 'The currently signed-in user. Rendered as a large card at the top of the component.', interfaceDefinition: TEAM_MEMBER_DEF },
  peers: { type: 'ITeamMember[]', description: 'Peers of the current user (colleagues at the same reporting level). Rendered in a responsive grid.', interfaceDefinition: TEAM_MEMBER_DEF },
  directReports: { type: 'ITeamMember[]', description: 'Direct reports of the current user. Rendered in a scrollable grid below peers. Append new pages for infinite scroll.', interfaceDefinition: TEAM_MEMBER_DEF },
  totalDirectReports: { type: 'number', description: 'Total number of direct reports — may exceed the loaded page. Used to render the count badge on the focal user card.' },
  isLoading: { type: 'boolean', description: 'Show the full skeleton loading state while initial data is being fetched. Default: false.' },
  isLoadingMore: { type: 'boolean', description: 'Show a spinner below the direct-reports grid while the next page is loading. Default: false.' },
  hasNextPage: { type: 'boolean', description: 'Whether more direct reports are available to load. Default: false.' },
  onLoadMore: { type: '() => void', description: 'Called when the user scrolls past 80% of the direct-reports scroll area. Requires hasNextPage to be true.' },
  directReportsMaxHeight: { type: 'string | number', description: 'CSS max-height of the direct-reports scroll area. Default: "400px".' },
  isLoadingMorePeers: { type: 'boolean', description: 'Show a spinner below the peers grid while the next page is loading. Default: false.' },
  hasNextPagePeers: { type: 'boolean', description: 'Whether more peers are available to load. Default: false.' },
  onLoadMorePeers: { type: '() => void', description: 'Called when the user scrolls past 80% of the peers scroll area. Requires hasNextPagePeers to be true.' },
  peersMaxHeight: { type: 'string | number', description: 'CSS max-height of the peers scroll area — only applied when onLoadMorePeers is provided. Default: "400px".' },
  onMemberClick: { type: '(member: ITeamMember) => void', description: 'Called when a member card is clicked. Makes all member cards appear clickable.' },
  onEmail: { type: '(member: ITeamMember) => void', description: 'Called when the email action button is clicked. Renders the email button when provided.' },
  onTeamsChat: { type: '(member: ITeamMember) => void', description: 'Called when the Teams chat action button is clicked. Renders the chat button when provided.' },
  onTeamsCall: { type: '(member: ITeamMember) => void', description: 'Called when the Teams call action button is clicked. Renders the call button when provided.' },
  onTeamsVideo: { type: '(member: ITeamMember) => void', description: 'Called when the Teams video action button is clicked. Renders the video button when provided.' },
  renderMemberHeader: { type: '(props: IMemberCardHeaderProps) => React.ReactNode', description: 'Custom render function for each member card header. Replaces the default avatar + name + title layout. Receives userId, displayName, jobTitle, avatarSize, and countLabel.', interfaceDefinition: MEMBER_CARD_HEADER_DEF },
  noDirectReportsMessage: { type: 'string', description: 'Message shown when directReports is empty. Default: "No direct reports".' },
  noPeersMessage: { type: 'string', description: 'Message shown when peers is empty. Default: "No peers found".' },
  skeletonCount: { type: 'number', description: 'Number of skeleton cards shown in each grid section during loading. Default: 6.' },
  className: { type: 'string', description: 'Additional CSS class applied to the root element.' },
  style: { type: 'React.CSSProperties', description: 'Inline styles applied to the root element.' },
});

export const CHOICE_GROUP_OPTION_DEF: IInterfaceDefinition = {
  name: 'IChoiceGroupOption',
  properties: [
    { name: 'key', type: 'string', required: true, description: 'Unique key for this option.' },
    { name: 'text', type: 'string', required: true, description: 'Label displayed below the tile.' },
    { name: 'icon', type: 'string | React.ReactNode', description: 'Iconify icon id or a React element.' },
    { name: 'imageUrl', type: 'string', description: 'URL of an image to display inside the tile.' },
    { name: 'preferImage', type: 'boolean', description: 'When both icon and imageUrl are set, forces the image.' },
    { name: 'disabled', type: 'boolean', description: 'Disables this individual option.' },
  ],
};

export const choiceGroupProps = defineProps<IChoiceGroupProps>({
  options: { type: 'IChoiceGroupOption[]', required: true, description: 'The list of options to render as selectable tiles.', interfaceDefinition: CHOICE_GROUP_OPTION_DEF },
  selectedKey: { type: 'string', description: 'The key of the currently selected option.' },
  onChange: { type: '(key: string, option: IChoiceGroupOption) => void', description: 'Fires when the user selects a different option.' },
  label: { type: 'string', description: 'Label rendered above the grid.' },
  tileWidth: { type: 'number | string', description: 'Fixed width for each tile (px or CSS string). Default: 140.' },
  tileHeight: { type: 'number | string', description: 'Fixed height for each tile (px or CSS string). Default: 120.' },
  disabled: { type: 'boolean', description: 'Disables all options.' },
  className: { type: 'string', description: 'Additional CSS class applied to the root element.' },
  style: { type: 'React.CSSProperties', description: 'Inline styles applied to the root element.' },
});

/* ─── Poll ─── */

const POLL_OPTION_DEF: IInterfaceDefinition = {
  name: 'IPollOption',
  properties: [
    { name: 'key', type: 'string', required: true, description: 'Unique key for this option.' },
    { name: 'text', type: 'string', required: true, description: 'Label displayed next to the option.' },
    { name: 'votes', type: 'number', required: true, description: 'Current vote count for this option.' },
    { name: 'disabled', type: 'boolean', description: 'Disables this individual option.' },
  ],
};

export const pollProps = defineProps<IPollProps>({
  question: { type: 'string', required: true, description: "The poll question rendered as the control's label." },
  options: { type: 'IPollOption[]', required: true, description: 'The list of options to render.', interfaceDefinition: POLL_OPTION_DEF },
  description: { type: 'string', description: 'Optional supporting text rendered under the question.' },
  icon: { type: 'React.ReactNode', description: 'Optional icon displayed beside the question. Uses PollRegular by default.' },
  selectedKey: { type: 'string', description: 'The key of the option the current user already voted for, if any. Opens straight into the results view when set.' },
  showResultsBeforeVote: { type: 'boolean', description: 'Shows live results even before the user votes. Default: false.' },
  onVote: { type: '(key: string, option: IPollOption) => Promise<void> | void', description: 'Fires when the user casts a vote. Can be async — the Vote button shows a submitting state until it resolves.' },
  disabled: { type: 'boolean', description: 'Disables all options and voting.' },
  className: { type: 'string', description: 'Additional CSS class applied to the root element.' },
  style: { type: 'React.CSSProperties', description: 'Inline styles applied to the root element.' },
});

/* ─── Aniversaries ─── */

const ANIVERSARY_ITEM_DEF: IInterfaceDefinition = {
  name: 'IAniversaryItem',
  properties: [
    { name: 'id', type: 'string', required: true, description: 'Stable key used by React and consumer callbacks.' },
    { name: 'displayName', type: 'string', required: true, description: 'Employee display name.' },
    { name: 'anniversaryDate', type: 'Date | string', required: true, description: "Date whose month/day represents the recurring anniversary (year is used only for yearsOfService calculation when startDate is absent)." },
    { name: 'startDate', type: 'Date | string', description: 'Employment start date; used to calculate years of service when yearsOfService is not set.' },
    { name: 'yearsOfService', type: 'number', description: 'Explicit years of service. Takes precedence over startDate calculation.' },
    { name: 'jobTitle', type: 'string', description: 'Role or job title shown below the display name.' },
    { name: 'department', type: 'string', description: 'Department or organisation unit shown beside the job title.' },
    { name: 'photoUrl', type: 'string', description: 'Image URL supplied to the Fluent UI Avatar.' },
    { name: 'data', type: 'unknown', description: 'Optional consumer data returned unchanged in callbacks.' },
  ],
};

export const aniversariesProps = defineProps<IAniversariesProps>({
  items: { type: 'readonly IAniversaryItem[]', required: true, description: 'Anniversary entries rendered by the control.', interfaceDefinition: ANIVERSARY_ITEM_DEF },
  title: { type: 'React.ReactNode', description: 'Heading shown above the list. Default: "Work anniversaries".' },
  description: { type: 'React.ReactNode', description: 'Optional supporting text below the heading.' },
  maxItems: { type: 'number', description: 'Maximum number of rows to render. Default: 5.' },
  sortByUpcoming: { type: 'boolean', description: 'Sort entries by their next anniversary occurrence. Default: true.' },
  highlightFirst: { type: 'boolean', description: 'Apply the gradient / confetti treatment to the first row. Default: true.' },
  showNextUpBadge: { type: 'boolean', description: 'Show the compact "Next up" badge on the first row. Default: true.' },
  showDetails: { type: 'boolean', description: 'Show employee job title / department metadata. Default: true.' },
  showDate: { type: 'boolean', description: 'Show the anniversary date. Default: true.' },
  showYears: { type: 'boolean', description: 'Show the years-of-service badge. Default: true.' },
  showCongratulateAction: { type: 'boolean', description: 'Show the congratulate icon action when onCongratulate is provided. Default: true.' },
  loading: { type: 'boolean', description: 'Display a loading spinner instead of items.' },
  emptyMessage: { type: 'React.ReactNode', description: 'Empty-state text. Default: "No upcoming work anniversaries.".' },
  locale: { type: 'string', description: 'BCP 47 locale used by Intl.DateTimeFormat for date formatting.' },
  today: { type: 'Date', description: 'Reference date used for sorting / testing. Default: new Date().' },
  className: { type: 'string', description: 'Optional class applied to the control root.' },
  rowClassName: { type: 'string', description: 'Optional class applied to every anniversary row.' },
  onItemClick: { type: '(item: IAniversaryItem) => void', description: 'Called when a row is selected. Makes all rows appear clickable.' },
  onCongratulate: { type: '(item: IAniversaryItem) => void', description: 'Called from the congratulate icon action. Renders the button when provided.' },
  onViewAll: { type: '() => void', description: 'Optional header action. Renders a navigation arrow button when provided.' },
  viewAllAriaLabel: { type: 'string', description: 'Accessible label for the header action. Default: "View all anniversaries".' },
  getCongratulateAriaLabel: { type: '(item: IAniversaryItem) => string', description: 'Accessible label factory for the congratulate action.' },
});

export const photoAlbumProps = defineProps<PhotoAlbumProps>({
  photos: { type: 'readonly PhotoAlbumPhoto[]', required: true, description: 'Photos with src, intrinsic width and height, plus optional alt, title, href, key, label, and srcSet values.' },
  layout: { type: '"rows" | "columns" | "masonry"', description: 'Responsive layout algorithm. Default: rows.' },
  spacing: { type: 'number | (containerWidth) => number', description: 'Gap between photos or tracks. Defaults responsively to 20, 15, 10, or 5 pixels.' },
  padding: { type: 'number | (containerWidth) => number', description: 'Padding around each photo. Default: 0.' },
  targetRowHeight: { type: 'number | (containerWidth) => number', description: 'Preferred justified-row height. Used only by the rows layout.' },
  rowConstraints: { type: 'PhotoAlbumRowConstraints | responsive callback', description: 'Minimum/maximum photos per row and optional single-row maximum height.' },
  columns: { type: 'number | (containerWidth) => number', description: 'Column count for columns and masonry layouts. Defaults responsively to 5, 4, 3, or 2.' },
  sizes: { type: 'PhotoAlbumResponsiveSizes', description: 'Base and viewport-specific sizes expressions used to generate accurate responsive image sizes.' },
  breakpoints: { type: 'readonly number[]', description: 'Container-width measurement breakpoints used to reduce unnecessary relayouts.' },
  defaultContainerWidth: { type: 'number', description: 'Initial width used during SSR and before ResizeObserver measures the client container.' },
  onClick: { type: '(context: PhotoAlbumClickContext) => void', description: 'Called with event, photo, original index, and computed photo geometry.' },
  render: { type: 'PhotoAlbumRenderers | responsive callback', description: 'Composition slots for container, track, photo, wrapper, link, button, image, and extras.' },
  componentsProps: { type: 'PhotoAlbumComponentProps | responsive callback', description: 'Native attributes or context callbacks for the generated container, track, wrapper, link, button, and image.' },
  skeleton: { type: 'React.ReactNode', description: 'Content rendered before a measurable layout is available.' },
  emptyContent: { type: 'React.ReactNode', description: 'Custom empty state when photos is empty.' },
  className: { type: 'string', description: 'Additional Emotion class on the album container.' },
  style: { type: 'React.CSSProperties', description: 'Inline host geometry merged into the album container.' },
  ariaLabel: { type: 'string', description: 'Accessible album label. Default: Photo album.' },
  id: { type: 'string', description: 'Optional album container id.' },
  lightbox: { type: 'boolean', description: 'Enables the integrated lightbox viewer for every layout.' },
  showThumbnails: { type: 'boolean', description: 'Shows lightbox thumbnails. Default: true.' },
  showZoom: { type: 'boolean', description: 'Shows lightbox zoom controls. Default: true.' },
  showSlideshow: { type: 'boolean', description: 'Shows lightbox slideshow controls. Default: true.' },
  showFullscreen: { type: 'boolean', description: 'Shows lightbox fullscreen controls. Default: true.' },
  slideshowInterval: { type: 'number', description: 'Lightbox slideshow interval in milliseconds. Default: 3000.' },
  minZoom: { type: 'number', description: 'Minimum lightbox zoom. Default: 1.' },
  maxZoom: { type: 'number', description: 'Maximum lightbox zoom. Default: 4.' },
  zoomStep: { type: 'number', description: 'Lightbox zoom increment. Default: 0.25.' },
  open: { type: 'boolean', description: 'Controlled lightbox open state.' },
  index: { type: 'number', description: 'Controlled lightbox photo index.' },
  defaultIndex: { type: 'number', description: 'Initial lightbox photo index.' },
  onOpenChange: { type: '(open: boolean) => void', description: 'Called when the lightbox opens or closes.' },
  onIndexChange: { type: '(index: number) => void', description: 'Called when the active lightbox photo changes.' },
  lightboxClassName: { type: 'string', description: 'Additional class applied to the lightbox surface.' },
  ssr: { type: 'boolean', description: 'Renders all breakpoint variants for zero-layout-shift SSR.' },
  ssrBreakpoints: { type: 'readonly number[]', description: 'Container breakpoints used by SSR rendering.' },
  infinite: { type: 'boolean', description: 'Enables the internal infinite-scroll area.' },
  hasMore: { type: 'boolean', description: 'Whether more photos are available for infinite loading.' },
  loadMore: { type: '() => Promise<void> | void', description: 'Loads the next photo batch when the selected infinite-scroll trigger is reached.' },
  infiniteScrollMode: { type: '"container" | "viewport"', description: 'Loads at 96% of the internal scrollbar or when the viewport sentinel becomes visible. Default: container.' },
  scrollAreaHeight: { type: 'React.CSSProperties["height"]', description: 'Height of the internal infinite-scroll area.' },
  scrollAreaAriaLabel: { type: 'string', description: 'Accessible label for the infinite-scroll region.' },
  loading: { type: 'boolean', description: 'Shows the infinite-loading state.' },
  error: { type: 'Error', description: 'Shows the infinite-loading error state.' },
  loadingContent: { type: 'React.ReactNode', description: 'Custom infinite-loading content.' },
  errorContent: { type: 'React.ReactNode', description: 'Custom infinite-loading error content.' },
  completeContent: { type: 'React.ReactNode', description: 'Custom infinite-loading completion content.' },
  retryLabel: { type: 'string', description: 'Label for the infinite-loading retry button.' },
  sortable: { type: 'boolean', description: 'Enables mouse, touch, and keyboard photo sorting.' },
  onPhotosChange: { type: '(photos: readonly PhotoAlbumPhoto[]) => void', description: 'Receives the reordered photos when sorting is enabled.' },
  getPhotoId: { type: '(photo, index) => string', description: 'Returns the stable identifier used by sorting and selection.' },
  disabled: { type: 'boolean', description: 'Disables sorting interactions.' },
  dragHandleLabel: { type: 'string', description: 'Accessible label for sorting interactions.' },
  selectionMode: { type: '"single" | "multiple"', description: 'Selection semantics used by SelectablePhotoAlbum. Default: multiple.' },
  selectedPhotoIds: { type: 'readonly string[]', description: 'Controlled list of selected photo identifiers.' },
  defaultSelectedPhotoIds: { type: 'readonly string[]', description: 'Initial identifiers for uncontrolled selection.' },
  onSelectionChange: { type: '(selectedPhotoIds, context) => void', description: 'Called with the new identifiers and selected-photo context.' },
  selectionDisabled: { type: 'boolean', description: 'Disables every photo selector without disabling album rendering.' },
  selectionGroupName: { type: 'string', description: 'Optional native radio group name for single selection.' },
  getSelectionAriaLabel: { type: '(context) => string', description: 'Creates localized accessible labels for each selector.' },
});

export const qrCodeProps = defineProps<QRCodeProps>({
  value: { type: 'string | string[]', required: true, description: 'Text or optimized data segments encoded into the QR code.' },
  size: { type: 'number', description: 'Rendered SVG width and height in pixels. Default: 128.' },
  level: { type: '"L" | "M" | "Q" | "H"', description: 'Error-correction level. Default: M.' },
  marginSize: { type: 'number', description: 'Quiet-zone size measured in QR modules. Default: 4.' },
  minVersion: { type: 'number', description: 'Minimum QR version from 1 through 40. Default: 1.' },
  boostLevel: { type: 'boolean', description: 'Raises error correction when possible without increasing the version. Default: true.' },
  background: { type: 'string | QRCodeGradientSettings', description: 'Solid or gradient SVG background. Default: white.' },
  gradient: { type: 'QRCodeGradientSettings', description: 'Linear or radial gradient shared by data modules and finder patterns.' },
  dataModulesSettings: { type: 'QRCodeDataModulesSettings', description: 'Module color, style, random/fixed size, and connected-line width.' },
  finderPatternOuterSettings: { type: 'QRCodeFinderPatternOuterSettings', description: 'Color and geometry for the three outer finder rings.' },
  finderPatternInnerSettings: { type: 'QRCodeFinderPatternInnerSettings', description: 'Color and geometry for the three inner finder shapes.' },
  imageSettings: { type: 'QRCodeImageSettings', description: 'Logo source, dimensions, position, opacity, CORS, and module excavation.' },
  svgProps: { type: 'React.SVGProps<SVGSVGElement>', description: 'Native attributes forwarded to the generated SVG.' },
  className: { type: 'string', description: 'Emotion class applied to the Fluent wrapper.' },
  style: { type: 'React.CSSProperties', description: 'Inline host geometry applied to the Fluent wrapper.' },
  responsive: { type: 'boolean', description: 'Lets the SVG shrink with its container while retaining size as its maximum.' },
  ariaLabel: { type: 'string', description: 'Accessible SVG name. Default: QR Code.' },
  showActions: { type: 'boolean', description: 'Shows the optional Fluent copy and download toolbar.' },
  showCopyAction: { type: 'boolean', description: 'Shows Copy when the action toolbar is enabled. Default: true.' },
  downloadFormats: { type: 'readonly ("svg" | "png" | "jpeg")[]', description: 'Formats displayed in the download menu.' },
  downloadFileName: { type: 'string', description: 'Base file name used by toolbar downloads. Default: qr-code.' },
  downloadSize: { type: 'number', description: 'Export width and height in pixels. Default: 500.' },
  onCopy: { type: '(value: string) => void', description: 'Called after a successful copy action.' },
  onDownload: { type: '(format: QRCodeDownloadFormat) => void', description: 'Called when a download is requested.' },
  renderActions: { type: '(context: QRCodeActionContext) => React.ReactNode', description: 'Composition slot appended to the Fluent action toolbar.' },
  errorContent: { type: 'React.ReactNode | (error: Error) => React.ReactNode', description: 'Custom error state for invalid or oversized content.' },
});

export const heatMapProps = defineProps<HeatMapProps>({
  value: { type: 'readonly HeatMapValue[]', description: 'Calendar values containing a date, count, and optional tooltip content or host data.' },
  startDate: { type: 'Date', description: 'First requested date. It is normalized to the beginning of its week.' },
  endDate: { type: 'Date', description: 'Optional fixed-range end date. Wider ranges scroll inside the control.' },
  rectSize: { type: 'number', description: 'Day-cell width and height. Default: 11.' },
  legendCellSize: { type: 'number', description: 'Legend-cell size. Set to zero to hide the legend. Default: 11.' },
  space: { type: 'number', description: 'Space between calendar and legend cells. Default: 2.' },
  monthPlacement: { type: '"top" | "bottom"', description: 'Places month labels above or below the day grid. Default: top.' },
  weekLabels: { type: 'readonly string[] | false', description: 'Seven localized weekday labels, or false to hide them.' },
  monthLabels: { type: 'readonly string[] | false', description: 'Twelve localized month labels, or false to hide them.' },
  panelColors: { type: 'Record<number, string> | readonly string[]', description: 'Explicit count thresholds or a color array from which thresholds are calculated.' },
  rectProps: { type: 'React.SVGProps<SVGRectElement>', description: 'Native properties forwarded to every day rectangle.' },
  legendProps: { type: 'React.SVGProps<SVGRectElement>', description: 'Native properties forwarded to every legend rectangle.' },
  rectRender: { type: '(props, day) => React.ReactElement | void', description: 'Composition callback for rendering each day cell.' },
  legendRender: { type: '(props, threshold) => React.ReactNode', description: 'Composition callback for rendering each legend cell.' },
  showTooltip: { type: 'boolean', description: 'Shows a Fluent UI tooltip for every day. Default: true.' },
  getTooltipContent: { type: '(day) => React.ReactNode', description: 'Creates custom Fluent tooltip content.' },
  getDayAriaLabel: { type: '(day) => string', description: 'Creates a localized accessible name for a day.' },
  onDayClick: { type: '(day, mouseEvent) => void', description: 'Called when a day receives a pointer click.' },
  onDayActivate: { type: '(day, mouseOrKeyboardEvent) => void', description: 'Called for click, Enter, or Space activation.' },
  width: { type: 'number | string', description: 'Explicit control width. A numeric width fixes the SVG calendar width.' },
  height: { type: 'number | string', description: 'Optional rendered SVG height override.' },
  responsive: { type: 'boolean', description: 'Measures the host with ResizeObserver when width is not numeric. Default: true.' },
  defaultContainerWidth: { type: 'number', description: 'SSR and pre-measurement width. Default: 676.' },
  ariaLabel: { type: 'string', description: 'Accessible SVG name. Default: Activity heat map.' },
  locale: { type: 'string', description: 'Intl locale used by default day labels and tooltips.' },
  className: { type: 'string', description: 'Emotion class applied to the Fluent wrapper.' },
  style: { type: 'React.CSSProperties', description: 'Inline host geometry applied to the Fluent wrapper.' },
  svgProps: { type: 'React.SVGProps<SVGSVGElement>', description: 'Native attributes forwarded to the generated SVG.' },
});

export const pdfViewerProps = defineProps<PdfViewerProps>({
  file: { type: 'string | ArrayBuffer | Blob | PDF source object', description: 'PDF source. Supports URLs, Blob/File values, ArrayBuffer values, and PDF.js source objects.' },
  showToolbar: { type: 'boolean', description: 'Render the Fluent UI PDF toolbar. Default: true.' },
  showThumbnails: { type: 'boolean', description: 'Enable the thumbnail sidebar toggle. Default: true.' },
  showOutline: { type: 'boolean', description: 'Enable the document outline sidebar toggle. Default: true.' },
  pageWidth: { type: 'number', description: 'Width passed to every rendered page.' },
  pageHeight: { type: 'number', description: 'Height passed to every rendered page when pageWidth is not set.' },
  thumbnailWidth: { type: 'number', description: 'Thumbnail width. Default: 140.' },
  scale: { type: 'number', description: 'Initial page scale. Default: 1.' },
  rotate: { type: 'number', description: 'Initial rotation in degrees.' },
  initialPage: { type: 'number', description: 'Initial page selected by toolbar navigation. Default: 1.' },
  minScale: { type: 'number', description: 'Minimum toolbar zoom. Default: 0.5.' },
  maxScale: { type: 'number', description: 'Maximum toolbar zoom. Default: 3.' },
  scaleStep: { type: 'number', description: 'Zoom increment used by the toolbar. Default: 0.25.' },
  renderTextLayer: { type: 'boolean', description: 'Render the selectable PDF text layer. Default: true.' },
  renderAnnotationLayer: { type: 'boolean', description: 'Render PDF links and annotations. Default: true.' },
  renderForms: { type: 'boolean', description: 'Render PDF form widgets. Default: false.' },
  options: { type: 'PDF.js DocumentInitParameters', description: 'Additional PDF.js options such as httpHeaders, withCredentials, cMapUrl, wasmUrl, and verbosity.' },
  onLoadSuccess: { type: '(pdf: PDFDocumentProxy) => void', description: 'Called when the PDF document is loaded.' },
  onLoadProgress: { type: '({ loaded, total }) => void', description: 'Called while the PDF source is loading.' },
  onLoadError: { type: '(error: Error) => void', description: 'Called when the document cannot be loaded.' },
  onPageChange: { type: '(pageNumber: number) => void', description: 'Called when toolbar, thumbnail, or outline navigation changes the selected page.' },
  onScaleChange: { type: '(scale: number) => void', description: 'Called when toolbar zoom changes the active scale.' },
  toolbarContent: { type: 'React.ReactNode', description: 'Additional Fluent UI content appended to the toolbar.' },
  className: { type: 'string', description: 'Additional Emotion class applied to the viewer root.' },
  style: { type: 'React.CSSProperties', description: 'Inline style converted to the viewer root Emotion class.' },
});

/* ───────────────────────────── Pickers ───────────────────────────── */

export const sitePickerProps = defineProps<ISitePickerProps>({
  selectedOptions: { type: 'ISitePickerOption[]', description: 'Currently selected sites (controlled).' },
  onSelectionChange: { type: '(selectedOptions: ISitePickerOption[]) => void', description: 'Fired when the selection changes (add or remove).' },
  maxSelectedOptions: { type: 'number', description: 'Maximum number of sites that can be selected. Unlimited when omitted.' },
  width: { type: 'string | number', description: 'CSS width of the picker root.' },
  className: { type: 'string', description: 'Additional CSS class applied to the root container.' },
  placeholder: { type: 'string', description: 'Placeholder text for the search input.' },
  noResultsMessage: { type: 'string', description: 'Message shown when there are no matching sites.' },
  loadingMessage: { type: 'string', description: 'Message shown while the initial or search load is running.' },
  loadingMoreMessage: { type: 'string', description: 'Message shown while loading more sites (infinite scroll).' },
  errorMessage: { type: 'string', description: 'Message shown when the Graph request fails.' },
  retryMessage: { type: 'string', description: 'Label for the retry action shown with errorMessage.' },
  searchDebounceMs: { type: 'number', description: 'Debounce delay applied to the search input.', defaultValue: '300' },
  disabled: { type: 'boolean', description: 'Disables the picker.' },
  pageSize: { type: 'number', description: 'Number of sites requested per page.', defaultValue: '25' },
  searchSites: { type: '(query: string, from: number, size: number) => Promise<ISiteSearchPage>', description: 'Optional override for the Graph Search call. When omitted the picker uses context.msGraphClientFactory.' },
});

export const teamPickerProps = defineProps<ITeamPickerProps>({
  context: { type: 'BaseComponentContext', description: 'SPFx context. Falls back to SPFxControlsProvider; optional when loadTeams is supplied.' },
  selectedOptions: { type: 'ITeamPickerOption[]', description: 'Controlled selected Teams teams.' },
  onSelectionChange: { type: '(selectedOptions: ITeamPickerOption[]) => void', description: 'Fired with the resolved team selection.' },
  multiSelect: { type: 'boolean', description: 'Allows more than one team to be selected.', defaultValue: 'false' },
  maxSelectedOptions: { type: 'number', description: 'Maximum number of teams selected in multi-select mode.' },
  width: { type: 'string | number', description: 'CSS width of the picker root.' },
  className: { type: 'string', description: 'Additional root class.' },
  label: { type: 'string', description: 'Visible label rendered above the picker.' },
  placeholder: { type: 'string', description: 'Placeholder shown in the search input.' },
  required: { type: 'boolean', description: 'Marks the label as required.', defaultValue: 'false' },
  disabled: { type: 'boolean', description: 'Disables the picker.', defaultValue: 'false' },
  pageSize: { type: 'number', description: 'Teams rendered per page.', defaultValue: '25' },
  searchDebounceMs: { type: 'number', description: 'Search debounce in milliseconds.', defaultValue: '300' },
  includeArchived: { type: 'boolean', description: 'Includes archived teams in the catalogue.', defaultValue: 'false' },
  noResultsMessage: { type: 'string', description: 'Message shown when no team matches.' },
  loadingMessage: { type: 'string', description: 'Initial/search loading message.' },
  loadingMoreMessage: { type: 'string', description: 'Infinite-scroll loading message.' },
  errorMessage: { type: 'string', description: 'Failure message.' },
  retryMessage: { type: 'string', description: 'Retry action label.' },
  tagMaxWidth: { type: 'string | number', description: 'Maximum selected-tag label width.' },
  loadTeams: { type: '(searchText: string, skip: number, top: number) => Promise<ITeamPickerPage>', description: 'Optional custom or server-side team loader.' },
});

export const teamChannelPickerProps = defineProps<ITeamChannelPickerProps>({
  context: { type: 'BaseComponentContext', description: 'SPFx context. Falls back to SPFxControlsProvider; optional when loadChannels is supplied.' },
  teamId: { type: 'string', description: 'Microsoft Teams team id whose accessible channels are listed. Required.' },
  selectedOptions: { type: 'ITeamChannelPickerOption[]', description: 'Controlled selected channels.' },
  onSelectionChange: { type: '(selectedOptions: ITeamChannelPickerOption[]) => void', description: 'Fired with the resolved channel selection.' },
  multiSelect: { type: 'boolean', description: 'Allows more than one channel.', defaultValue: 'false' },
  maxSelectedOptions: { type: 'number', description: 'Maximum number of selected channels in multi-select mode.' },
  width: { type: 'string | number', description: 'CSS width of the picker root.' },
  className: { type: 'string', description: 'Additional root class.' },
  label: { type: 'string', description: 'Visible label rendered above the picker.' },
  placeholder: { type: 'string', description: 'Search input placeholder.' },
  required: { type: 'boolean', description: 'Marks the label as required.', defaultValue: 'false' },
  disabled: { type: 'boolean', description: 'Disables the picker. The picker is also disabled when teamId is empty.', defaultValue: 'false' },
  pageSize: { type: 'number', description: 'Channels rendered per page.', defaultValue: '25' },
  searchDebounceMs: { type: 'number', description: 'Search debounce in milliseconds.', defaultValue: '300' },
  includeArchived: { type: 'boolean', description: 'Includes archived accessible channels.', defaultValue: 'false' },
  noResultsMessage: { type: 'string', description: 'Message shown when no channel matches.' },
  loadingMessage: { type: 'string', description: 'Initial/search loading message.' },
  loadingMoreMessage: { type: 'string', description: 'Infinite-scroll loading message.' },
  errorMessage: { type: 'string', description: 'Failure message.' },
  retryMessage: { type: 'string', description: 'Retry action label.' },
  tagMaxWidth: { type: 'string | number', description: 'Maximum selected-tag label width.' },
  loadChannels: { type: '(teamId: string, searchText: string, skip: number, top: number) => Promise<ITeamChannelPickerPage>', description: 'Optional custom or server-side channel loader.' },
});

export const peoplePickerProps = defineProps<IPeoplePickerProps>({
  context: { type: 'BaseComponentContext', description: 'SPFx context. Falls back to SPFxControlsProvider; optional when searchPeople is supplied.' },
  selectedOptions: { type: 'IPeoplePickerOption[]', description: 'Controlled selected people.' },
  onSelectionChange: { type: '(selectedOptions: IPeoplePickerOption[]) => void', description: 'Fired with the resolved person selection.' },
  multiSelect: { type: 'boolean', description: 'Allows more than one person to be selected.', defaultValue: 'false' },
  maxSelectedOptions: { type: 'number', description: 'Maximum number of people selected in multi-select mode.' },
  width: { type: 'string | number', description: 'CSS width of the picker root.' },
  className: { type: 'string', description: 'Additional root class.' },
  label: { type: 'string', description: 'Visible label rendered above the picker.' },
  placeholder: { type: 'string', description: 'Placeholder shown in the search input.' },
  required: { type: 'boolean', description: 'Marks the label as required.', defaultValue: 'false' },
  disabled: { type: 'boolean', description: 'Disables the picker.', defaultValue: 'false' },
  pageSize: { type: 'number', description: 'People requested per page.', defaultValue: '25' },
  searchDebounceMs: { type: 'number', description: 'Search debounce in milliseconds.', defaultValue: '300' },
  noResultsMessage: { type: 'string', description: 'Message shown when no person matches.' },
  loadingMessage: { type: 'string', description: 'Initial/search loading message.' },
  loadingMoreMessage: { type: 'string', description: 'Infinite-scroll loading message.' },
  errorMessage: { type: 'string', description: 'Failure message.' },
  retryMessage: { type: 'string', description: 'Retry action label.' },
  tagMaxWidth: { type: 'string | number', description: 'Maximum selected-tag label width.' },
  searchPeople: { type: '(query: string, from: number, size: number) => Promise<IPeopleSearchPage>', description: 'Optional override for the Graph Search call (tests / custom routing).' },
});

export const listPickerProps = defineProps<IListPickerProps>({
  context: { type: 'WebPartContext', description: 'SPFx context. Optional when loadLists is supplied.' },
  baseTemplate: { type: 'number | number[]', description: 'Restrict results to one or more list base templates (101 = document library).' },
  filter: { type: 'string', description: 'OData $filter applied to the lists request. Takes precedence over baseTemplate and includeHidden.' },
  includeHidden: { type: 'boolean', description: 'Include hidden lists in the results.' },
  orderBy: { type: 'LibsOrderBy', description: 'Ordering applied server-side (Id or Title).' },
  selectedList: { type: 'string | string[]', description: 'Currently selected list id(s) (controlled).' },
  multiSelect: { type: 'boolean', description: 'Allow selecting several lists.' },
  label: { type: 'string', description: 'Label rendered above the picker.' },
  placeholder: { type: 'string', description: 'Placeholder text for the search input.' },
  onSelectionChanged: { type: '(newValue: string | string[]) => void', description: 'Receives a string when multiSelect is false, a string[] otherwise.' },
  webAbsoluteUrl: { type: 'string', description: 'Web whose lists are queried. Defaults to the current web.' },
  contentTypeId: { type: 'string', description: 'Only return lists that contain this content type id.' },
  refreshToggle: { type: 'boolean', description: 'Flip to force a reload of the current page.' },
  pageSize: { type: 'number', description: 'Number of lists requested per page.', defaultValue: '25' },
  searchDebounceMs: { type: 'number', description: 'Debounce delay applied to the search input.', defaultValue: '300' },
  width: { type: 'string | number', description: 'CSS width of the picker root.' },
  noResultsMessage: { type: 'string', description: 'Message shown when there are no matching lists.' },
  loadingMessage: { type: 'string', description: 'Message shown while the initial or search load is running.' },
  loadingMoreMessage: { type: 'string', description: 'Message shown while loading more lists (infinite scroll).' },
  errorMessage: { type: 'string', description: 'Message shown when the request fails.' },
  retryMessage: { type: 'string', description: 'Label for the retry action shown with errorMessage.' },
  loadLists: { type: '(searchText: string, skip: number, top: number) => Promise<IListPickerPage>', description: 'Optional override for the SharePoint lists request.' },
  selectedOptions: { type: 'IListPickerOption[]', description: 'Rich selection model used by the ItemPicker layer.' },
  onSelectionChange: { type: '(selectedOptions: IListPickerOption[]) => void', description: 'Fired with the rich selection model.' },
  maxSelectedOptions: { type: 'number', description: 'Maximum number of lists that can be selected.' },
});

export const fieldPickerProps = defineProps<IFieldPickerProps>({
  context: { type: 'WebPartContext', description: 'SPFx context. Optional when loadFields is supplied.' },
  listId: { type: 'string', description: 'List whose fields are listed. When omitted the web site columns are used.' },
  includeHidden: { type: 'boolean', description: 'Include hidden fields in the results.' },
  includeReadOnly: { type: 'boolean', description: 'Include read-only fields in the results.' },
  group: { type: 'string', description: 'Only return fields belonging to this group.' },
  filter: { type: 'string', description: 'OData $filter applied to the fields request. Takes precedence over includeHidden, includeReadOnly and group.' },
  orderBy: { type: 'FieldsOrderBy', description: 'Ordering applied server-side (Title or InternalName).' },
  selectedFields: { type: 'string | string[]', description: 'Currently selected field internal name(s) (controlled).' },
  multiSelect: { type: 'boolean', description: 'Allow selecting several fields.' },
  label: { type: 'string', description: 'Label rendered above the picker.' },
  placeholder: { type: 'string', description: 'Placeholder text for the search input.' },
  onSelectionChanged: { type: '(newValue: IFieldPickerField | IFieldPickerField[]) => void', description: 'Receives a single field when multiSelect is false, an array otherwise.' },
  filterItems: { type: '(fields: IFieldPickerField[]) => IFieldPickerField[]', description: 'Client-side post-filter applied to each loaded page.' },
  webAbsoluteUrl: { type: 'string', description: 'Web whose fields are queried. Defaults to the current web.' },
  showBlankOption: { type: 'boolean', description: 'Render an empty option to clear the selection. Only applies when multiSelect is false.' },
  excludeFields: { type: 'string[]', description: 'Internal names removed from the results.' },
  refreshToggle: { type: 'boolean', description: 'Flip to force a reload of the current page.' },
  pageSize: { type: 'number', description: 'Number of fields requested per page.', defaultValue: '25' },
  searchDebounceMs: { type: 'number', description: 'Debounce delay applied to the search input.', defaultValue: '300' },
  width: { type: 'string | number', description: 'CSS width of the picker root.' },
  noResultsMessage: { type: 'string', description: 'Message shown when there are no matching fields.' },
  loadingMessage: { type: 'string', description: 'Message shown while the initial or search load is running.' },
  loadingMoreMessage: { type: 'string', description: 'Message shown while loading more fields (infinite scroll).' },
  errorMessage: { type: 'string', description: 'Message shown when the request fails.' },
  retryMessage: { type: 'string', description: 'Label for the retry action shown with errorMessage.' },
  loadFields: { type: '(searchText: string, skip: number, top: number) => Promise<IFieldPickerPage>', description: 'Optional override for the SharePoint fields request.' },
  selectedOptions: { type: 'IFieldPickerOption[]', description: 'Rich selection model used by the ItemPicker layer.' },
  onSelectionChange: { type: '(selectedOptions: IFieldPickerOption[]) => void', description: 'Fired with the rich selection model.' },
  maxSelectedOptions: { type: 'number', description: 'Maximum number of fields that can be selected.' },
});

export const contentTypePickerProps = defineProps<IContentTypePickerProps>({
  context: { type: 'BaseComponentContext', description: 'Defaults to the SPFxControlsProvider context.' },
  webAbsoluteUrl: { type: 'string', description: 'Target web. Defaults to the current web.' },
  listId: { type: 'string', description: 'List or library ID. Omit for site content types.' },
  label: { type: 'string', description: 'Visible label and accessible name.' },
  placeholder: { type: 'string', description: 'Search input placeholder.' },
  className: { type: 'string', description: 'CSS class applied to the picker container.' },
  width: { type: 'string | number', description: 'CSS width of the picker.' },
  disabled: { type: 'boolean', description: 'Disable the picker.' },
  group: { type: 'string', description: 'Only include content types in this group.' },
  includeHidden: { type: 'boolean', description: 'Include hidden content types.', defaultValue: 'true' },
  includeReadOnly: { type: 'boolean', description: 'Include read-only content types.', defaultValue: 'true' },
  filter: { type: 'string', description: 'OData filter that takes precedence over group and the include flags.' },
  orderBy: { type: 'ContentTypesOrderBy', description: 'Order by name or string ID.' },
  filterItems: { type: '(contentTypes: IContentTypePickerContentType[]) => IContentTypePickerContentType[]', description: 'Post-filter the loaded catalog.' },
  multiSelect: { type: 'boolean', description: 'Allow selecting multiple content types.', defaultValue: 'false' },
  maxSelectedOptions: { type: 'number', description: 'Selection limit in multi-select mode.' },
  showBlankOption: { type: 'boolean', description: 'Show a clear action in single-select mode.' },
  selectedContentTypes: { type: 'string | string[]', description: 'Controlled content type IDs.' },
  selectedOptions: { type: 'IContentTypePickerOption[]', description: 'Controlled option objects. Takes precedence over selectedContentTypes.' },
  onSelectionChanged: { type: '(value: IContentTypePickerContentType | IContentTypePickerContentType[] | undefined) => void', description: 'Returns a content type, undefined when single selection is cleared, or an array.' },
  onSelectionChange: { type: '(options: IContentTypePickerOption[]) => void', description: 'Returns the selection as option objects.' },
  searchDebounceMs: { type: 'number', description: 'Delay applied to the search input in milliseconds.', defaultValue: '300' },
  noResultsMessage: { type: 'string', description: 'Message when no results match.' },
  loadingMessage: { type: 'string', description: 'Message while the catalog is loading.' },
  errorMessage: { type: 'string', description: 'Message when the request fails.' },
  retryMessage: { type: 'string', description: 'Label for the retry action.' },
  loadContentTypes: { type: '(query: IContentTypePickerQueryOptions, signal: AbortSignal) => Promise<IContentTypePickerContentType[]>', description: 'Custom loader for hosts outside SharePoint or with their own client.' },
});

export const folderPickerProps = defineProps<IFolderPickerProps>({
  context: { type: 'BaseComponentContext', description: 'SPFx context. Optional when loadFolders is supplied.' },
  label: { type: 'string', description: 'Label rendered above the picker.' },
  rootFolder: { type: 'IFolderPickerFolder', description: 'Lowest folder that can be explored. Defaults to the current web root.' },
  siteAbsoluteUrl: { type: 'string', description: 'Absolute URL of the site owning rootFolder.' },
  required: { type: 'boolean', description: 'Marks the label as required.' },
  disabled: { type: 'boolean', description: 'Disable the picker.' },
  onSelect: { type: '(folder: IFolderPickerFolder) => void', description: 'PnP-compatible callback fired with the selected folder.' },
  selectedOptions: { type: 'IFolderPickerOption[]', description: 'Controlled selection, expressed as option objects.' },
  onSelectionChange: { type: '(selectedOptions: IFolderPickerOption[]) => void', description: 'Fired with the resolved option objects.' },
  placeholder: { type: 'string', description: 'Placeholder shown in the trigger while nothing is selected.', defaultValue: 'Select folders' },
  noResultsMessage: { type: 'string', description: 'Message shown when a folder has no sub-folders.', defaultValue: 'No folders found' },
  loadingMessage: { type: 'string', description: 'Message shown while the root level is loading.', defaultValue: 'Loading folders…' },
  loadingMoreMessage: { type: 'string', description: 'Message shown while loading more folders (infinite scroll).', defaultValue: 'Loading more folders…' },
  errorMessage: { type: 'string', description: 'Message shown when the request fails.' },
  retryMessage: { type: 'string', description: 'Label for the retry action shown with errorMessage.', defaultValue: 'Retry' },
  pageSize: { type: 'number', description: 'Number of folders requested per page.', defaultValue: '25' },
  width: { type: 'string | number', description: 'CSS width of the picker root.' },
  className: { type: 'string', description: 'Additional CSS class applied to the root element.' },
  loadFolders: { type: '(searchText: string, skip: number, top: number, folderServerRelativeUrl: string) => Promise<IFolderPickerPage>', description: 'Optional override for the SharePoint folders request.' },
  defaultExpandedValues: { type: 'string[]', description: 'Folders expanded on first render (server-relative URLs).' },
  expandedValues: { type: 'string[]', description: 'Controlled set of expanded folders.' },
  onExpandedChange: { type: '(values: string[]) => void', description: 'Fired when the set of expanded folders changes.' },
  treeIndentSize: { type: 'number', description: 'Indentation applied per tree level, in pixels.', defaultValue: '20' },
  selectionMode: { type: "'single' | 'multiple'", description: 'Whether the tree allows one or many selected folders.', defaultValue: "'single'" },
});

export const taxonomyPickerProps = defineProps<ITaxonomyPickerProps>({
  context: { type: 'BaseComponentContext', description: 'SPFx context. Optional when loadTerms is supplied.' },
  termSetId: { type: 'string', description: 'Id of the term set whose terms are offered. Braces optional. Required.' },
  label: { type: 'string', description: 'Label rendered above the picker.' },
  required: { type: 'boolean', description: 'Marks the label as required.' },
  disabled: { type: 'boolean', description: 'Disable the picker.' },
  onSelect: { type: '(term: ITaxonomyPickerTerm) => void', description: 'PnP-compatible callback fired with the selected term.' },
  selectedOptions: { type: 'ITaxonomyPickerOption[]', description: 'Controlled selection, expressed as option objects.' },
  onSelectionChange: { type: '(selectedOptions: ITaxonomyPickerOption[]) => void', description: 'Fired with the resolved option objects.' },
  placeholder: { type: 'string', description: 'Placeholder shown in the trigger while nothing is selected.', defaultValue: 'Select a term…' },
  noResultsMessage: { type: 'string', description: 'Message shown when the term set has no terms.', defaultValue: 'No terms found' },
  loadingMessage: { type: 'string', description: 'Message shown while the root level is loading.', defaultValue: 'Loading terms…' },
  loadingMoreMessage: { type: 'string', description: 'Message shown while loading more terms (infinite scroll).', defaultValue: 'Loading more terms…' },
  errorMessage: { type: 'string', description: 'Message shown when the request fails.' },
  retryMessage: { type: 'string', description: 'Label for the retry action shown with errorMessage.', defaultValue: 'Retry' },
  pageSize: { type: 'number', description: 'Number of terms requested per page.', defaultValue: '25' },
  width: { type: 'string | number', description: 'CSS width of the picker root.' },
  className: { type: 'string', description: 'Additional CSS class applied to the root element.' },
  languageTag: { type: 'string', description: 'Language used to resolve term labels. Defaults to the UI culture.' },
  loadTerms: { type: '(termSetId: string, parentTermId: string | undefined, skip: number, top: number) => Promise<ITaxonomyPickerPage>', description: 'Optional override for the SharePoint term store request.' },
  defaultExpandedValues: { type: 'string[]', description: 'Terms expanded on first render (term ids).' },
  expandedValues: { type: 'string[]', description: 'Controlled set of expanded terms.' },
  onExpandedChange: { type: '(values: string[]) => void', description: 'Fired when the set of expanded terms changes.' },
  treeIndentSize: { type: 'number', description: 'Indentation applied per tree level, in pixels.', defaultValue: '20' },
  selectionMode: { type: "'single' | 'multiple'", description: 'Whether the tree allows one or many selected terms.', defaultValue: "'single'" },
});

export const termSetNavigationProps = defineProps<ITermSetNavigationProps>({
  context: { type: 'BaseComponentContext', description: 'SPFx context. Optional when loadTerms is supplied.' },
  themeVariant: { type: 'IReadonlyTheme', description: 'Optional SharePoint theme override. Omit to use the active SPFx provider theme.' },
  termSetId: { type: 'string', description: 'Id of the term set whose hierarchy is rendered. Braces optional. Required.' },
  label: { type: 'string', description: 'Visible label rendered above the tree.' },
  showContextMenu: { type: 'boolean', description: 'Shows per-term Fluent UI context actions.', defaultValue: 'false' },
  contextMenuItems: { type: 'ITermSetNavigationAction[]', description: 'Actions rendered in each term menu.' },
  onSelected: { type: '(term: TermSetNavigationTerm) => void', description: 'Called when a term is selected.' },
  onSelectedTermAction: { type: '(term: TermSetNavigationTerm, key: string) => void', description: 'Called when an action is chosen for a term.' },
  selectedTermId: { type: 'string', description: 'Controlled selected term id.' },
  defaultSelectedTermId: { type: 'string', description: 'Initial selection for uncontrolled usage.' },
  defaultExpandedValues: { type: 'string[]', description: 'Terms expanded on first render.' },
  expandedValues: { type: 'string[]', description: 'Controlled expanded term ids.' },
  onExpandedChange: { type: '(values: string[]) => void', description: 'Fired when the expanded terms change.' },
  languageTag: { type: 'string', description: 'Preferred language for term labels.' },
  pageSize: { type: 'number', description: 'Terms requested per node.', defaultValue: '25' },
  maxHeight: { type: 'number', description: 'Maximum tree height.', defaultValue: '480' },
  width: { type: 'string | number', description: 'CSS width of the root.', defaultValue: "'100%'" },
  ariaLabel: { type: 'string', description: 'Accessible name for the tree.' },
  contextMenuAriaLabel: { type: 'string', description: 'Localized action-button label prefix.' },
  noResultsMessage: { type: 'string', description: 'Message shown for an empty term set.' },
  loadingMessage: { type: 'string', description: 'Message shown while the root terms load.' },
  loadingMoreMessage: { type: 'string', description: 'Message shown while another child page loads.' },
  errorMessage: { type: 'string', description: 'Message shown when loading fails.' },
  retryMessage: { type: 'string', description: 'Retry action label.' },
  disabled: { type: 'boolean', description: 'Disables selection, expansion and actions.', defaultValue: 'false' },
  loadTerms: { type: '(termSetId, parentTermId, skip, top) => Promise<ITaxonomyPickerPage>', description: 'Optional custom term-store loader.' },
  className: { type: 'string', description: 'Additional CSS class for the root.' },
  style: { type: 'React.CSSProperties', description: 'Inline styles for the root.' },
});

export const securityTrimmedControlProps =
  defineProps<ISecurityTrimmedControlProps>({
    context: {
      type: 'BaseComponentContext',
      description:
        'SPFx context. Optional when provided by SPFxControlsProvider or checkPermissions.',
    },
    permissions: {
      type: 'readonly SecurityTrimmedPermission[]',
      description:
        'SharePoint SPPermission-compatible masks required to reveal the content.',
    },
    level: {
      type: 'PermissionLevel',
      description:
        'Target scope: currentWeb, currentList, remoteWeb, remoteListOrLib, remoteListItem, or remoteFolder.',
    },
    permissionMatchMode: {
      type: "'all' | 'any'",
      description: 'Require every permission or at least one permission.',
      defaultValue: "'all'",
    },
    remoteSiteUrl: {
      type: 'string',
      description: 'Absolute URL of the remote SharePoint web.',
    },
    relativeLibOrListUrl: {
      type: 'string',
      description: 'Server-relative remote list or library URL.',
    },
    folderPath: {
      type: 'string',
      description:
        'Full folder URL or a folder path relative to relativeLibOrListUrl.',
    },
    itemId: {
      type: 'number',
      description: 'Remote list item id used by the remoteListItem level.',
    },
    checkPermissions: {
      type: '(options) => boolean | Promise<boolean>',
      description:
        'Optional custom checker for delegated, cached, or mocked permission decisions.',
    },
    showLoadingAnimation: {
      type: 'boolean',
      description: 'Shows the default Fluent UI spinner while checking.',
      defaultValue: 'false',
    },
    loadingControl: {
      type: 'React.ReactNode',
      description: 'Custom content rendered during a permission check.',
    },
    noPermissionsControl: {
      type: 'React.ReactNode',
      description: 'Content rendered when the required permissions do not match.',
    },
    errorControl: {
      type: 'React.ReactNode | ((error) => React.ReactNode)',
      description: 'Custom content rendered when the check fails.',
    },
    onPermissionsChecked: {
      type: '(hasPermissions: boolean) => void',
      description: 'Called after a successful permission decision.',
    },
    onError: {
      type: '(error: Error) => void',
      description: 'Called when the permission check fails.',
    },
    loadingMessage: {
      type: 'string',
      description: 'Accessible loading label.',
    },
    errorMessage: {
      type: 'string',
      description: 'Overrides the visible permission-check error message.',
    },
    retryMessage: {
      type: 'string',
      description: 'Label of the retry action.',
    },
    className: {
      type: 'string',
      description: 'Additional class applied to the root.',
    },
    style: {
      type: 'React.CSSProperties',
      description: 'Inline styles applied to the root.',
    },
  });

export const treeControlProps = defineProps<ITreeControlProps>({
  nodes: { type: 'ITreeControlNode[]', description: 'Root nodes. Declare hasChildren on nodes whose children are not loaded yet.' },
  loadChildren: { type: '(node: ITreeControlNode, skip: number, top: number) => Promise<ITreeControlChildrenPage>', description: 'Fetches a page of children for a node. Called once per node, on first expand.' },
  pageSize: { type: 'number', description: 'Number of children requested per page.', defaultValue: '25' },
  selectionMode: { type: "'single' | 'multiple'", description: 'Single or multiple selection.', defaultValue: "'single'" },
  selectionIndicator: { type: "'checkbox' | 'none'", description: 'Shows the checkbox affordance or a navigation-only highlighted row.', defaultValue: "'checkbox'" },
  renderNodeActions: { type: '(node, state) => ReactNode', description: 'Renders reusable actions at the end of a node row.' },
  selectedValues: { type: 'string[]', description: 'Controlled selection.' },
  defaultSelectedValues: { type: 'string[]', description: 'Selection applied on first render when uncontrolled.', defaultValue: '[]' },
  onSelectionChange: { type: '(values: string[], nodes: ITreeControlNode[]) => void', description: 'Fired with the selected values and their nodes.' },
  expandedValues: { type: 'string[]', description: 'Controlled expansion.' },
  defaultExpandedValues: { type: 'string[]', description: 'Nodes expanded on first render when uncontrolled.', defaultValue: '[]' },
  onExpandedChange: { type: '(values: string[]) => void', description: 'Fired when the expanded set changes.' },
  indentSize: { type: 'number', description: 'Indentation per level, in pixels. Children align with their parent label.', defaultValue: '20' },
  disabled: { type: 'boolean', description: 'Disables interaction.', defaultValue: 'false' },
  width: { type: 'string | number', description: 'CSS width of the root element.' },
  maxHeight: { type: 'string | number', description: 'Max height of the scroll container.', defaultValue: '320' },
  className: { type: 'string', description: 'Additional CSS class applied to the root element.' },
  label: { type: 'string', description: 'Visible label rendered above the tree.' },
  required: { type: 'boolean', description: 'Marks the label as required.', defaultValue: 'false' },
  ariaLabel: { type: 'string', description: 'Accessible name for the tree.' },
  loadingMessage: { type: 'string', description: 'Shown while a node loads its first page.', defaultValue: 'Loading…' },
  loadingMoreMessage: { type: 'string', description: 'Shown while a further page loads.', defaultValue: 'Loading more…' },
  loadMoreMessage: { type: 'string', description: 'Label of the manual paging button.', defaultValue: 'Load more' },
  errorMessage: { type: 'string', description: 'Shown when a page fails.', defaultValue: 'Unable to load items. Please try again.' },
  retryMessage: { type: 'string', description: 'Label of the retry action.', defaultValue: 'Retry' },
  emptyMessage: { type: 'string', description: 'Shown when a node has no children.', defaultValue: 'No items to display.' },
  expandNodeLabel: { type: 'string', description: 'aria-label for the expand action.', defaultValue: 'Expand' },
  collapseNodeLabel: { type: 'string', description: 'aria-label for the collapse action.', defaultValue: 'Collapse' },
});

/* ──────────────────────── UserCard / StackedUsers ──────────────────────── */

export const userCardProps = defineProps<IUserCardProps>({
  userId: { type: 'string', description: 'User id fetched from Microsoft Graph. Ignored when user is supplied.' },
  user: { type: 'Partial<User> & Partial<IUserInfo>', description: 'Provide the profile directly to skip the Graph request entirely.' },
  context: { type: 'BaseComponentContext', description: 'SPFx context override. Defaults to SPFxControlsProvider.' },
  avatarSize: { type: 'AvatarSize', description: 'Avatar size in pixels.', defaultValue: '32' },
  showHoverCard: { type: 'boolean', description: 'Wrap the card in a LivePersona hover card.', defaultValue: 'true' },
  className: { type: 'string', description: 'Additional CSS class applied to the root element.' },
  textPosition: { type: "'after' | 'before' | 'below'", description: 'Where the text sits relative to the avatar.', defaultValue: "'after'" },
  secondaryText: { type: '{ showSecondaryText?: boolean; text?: string }', description: 'Second line. Falls back to the job title.' },
  tertiaryText: { type: '{ showTertiaryText?: boolean; text?: string }', description: 'Third line. Falls back to mail or UPN.' },
  quaternaryText: { type: '{ showQuaternaryText?: boolean; text?: string }', description: 'Fourth line. Falls back to the presence label.' },
  avatarOnly: { type: 'boolean', description: 'Render only the avatar, without any text.', defaultValue: 'false' },
  showPresence: { type: 'boolean', description: 'Show the presence badge on the avatar. Turn it off when the supplied user has no presence.', defaultValue: 'true' },
  initials: { type: 'string', description: 'Initials shown when no photo is available.' },
});

export const stackedUsersProps = defineProps<IStackedUsersProps>({
  users: { type: 'User[]', description: 'Users to display.', required: true },
  maxVisible: { type: 'number', description: 'Users shown before the overflow counter appears.', defaultValue: '5' },
  avatarSize: { type: 'AvatarSize', description: 'Avatar size in pixels.', defaultValue: '32' },
  showHoverCard: { type: 'boolean', description: 'Show a hover card on each avatar.', defaultValue: 'true' },
  context: { type: 'BaseComponentContext', description: 'SPFx context override. Defaults to SPFxControlsProvider.' },
  className: { type: 'string', description: 'Additional CSS class applied to the root element.' },
  layout: { type: "'stack' | 'spread'", description: 'Overlapping avatars or evenly spaced ones.', defaultValue: "'stack'" },
  overflowText: { type: 'string', description: 'Text shown in the overflow button.', defaultValue: "'+{count}'" },
});

export const listItemAttachmentsProps = defineProps<IListItemAttachmentsProps>({
  context: { type: 'BaseComponentContext', description: 'SPFx context override. Defaults to SPFxControlsProvider.' },
  listId: { type: 'string', description: 'GUID of the list that owns the item.', required: true },
  itemId: { type: 'number', description: 'Id of the list item. Omit it to stage files until the item exists.' },
  webUrl: { type: 'string', description: 'Absolute URL of the site. Defaults to the current web.' },
  label: { type: 'string', description: 'Main text shown in the header and on the empty placeholder.' },
  description: { type: 'string', description: 'Secondary text shown on the empty placeholder.' },
  displayMode: { type: 'AttachmentsDisplayMode', description: 'Tiles, list, or compact list rendering.', defaultValue: "'tiles'" },
  disabled: { type: 'boolean', description: 'Disables uploads and deletions.', defaultValue: 'false' },
  openAttachmentsInNewWindow: { type: 'boolean', description: 'Opens attachments in a new tab. Required inside Microsoft Teams.', defaultValue: 'false' },
  maxFileSize: { type: 'number', description: 'Maximum size in bytes allowed for a single attachment.', defaultValue: '262144000' },
  maxAttachments: { type: 'number', description: 'Maximum number of attachments allowed on the item.' },
  onAttachmentChange: { type: '(itemData: unknown) => void', description: 'Called with the refreshed item after an add or a delete.' },
  onError: { type: '(error: Error) => void', description: 'Called when loading, uploading, or deleting fails.' },
  strings: { type: 'Partial<IListItemAttachmentsStrings>', description: 'Overrides for the localized strings used by the control.' },
  className: { type: 'string', description: 'Additional CSS class applied to the root element.' },
  style: { type: 'React.CSSProperties', description: 'Inline styles applied to the root element.' },
});

export const listItemCommentsProps = defineProps<IListItemCommentsProps>({
  context: { type: 'BaseComponentContext', description: 'SPFx context override. Defaults to SPFxControlsProvider.' },
  listId: { type: 'string', description: 'GUID of the list that owns the item.', required: true },
  itemId: { type: 'number', description: 'Id of the list item whose comments are shown.', required: true },
  webUrl: { type: 'string', description: 'Absolute URL of the site. Defaults to the current web.' },
  label: { type: 'string', description: 'Header text shown above the feed.', defaultValue: "'Comments'" },
  numberCommentsPerPage: { type: '5 | 10 | 15 | 20', description: 'Page size used when loading comments.', defaultValue: '10' },
  highlightedCommentId: { type: 'string', description: 'Id of a comment to scroll into view and outline.' },
  sortOrder: { type: 'CommentsSortOrder', description: 'Newest first or oldest first.', defaultValue: "'Newest'" },
  disabled: { type: 'boolean', description: 'Disables the composer and all actions.', defaultValue: 'false' },
  allowComments: { type: 'boolean', description: 'Shows the composer so new comments can be posted.', defaultValue: 'true' },
  allowLikes: { type: 'boolean', description: 'Shows the like and unlike action on each comment.', defaultValue: 'true' },
  allowDelete: { type: 'boolean', description: 'Allows deleting comments, with a confirmation dialog.', defaultValue: 'true' },
  maxLength: { type: 'number', description: 'Maximum comment length enforced by the composer.', defaultValue: '2000' },
  currentUserEmail: { type: 'string', description: 'Email used to resolve the composer avatar and ownership.' },
  onCommentAdded: { type: '(comment: IListItemComment) => void', description: 'Called after a comment is posted.' },
  onCommentDeleted: { type: '(commentId: string) => void', description: 'Called after a comment is deleted.' },
  onError: { type: '(error: Error) => void', description: 'Called when loading or mutating comments fails.' },
  strings: { type: 'Partial<IListItemCommentsStrings>', description: 'Overrides for the localized strings used by the control.' },
  className: { type: 'string', description: 'Additional CSS class applied to the root element.' },
  style: { type: 'React.CSSProperties', description: 'Inline styles applied to the root element.' },
});

export const progressActionProps = defineProps<IProgressAction>({
  title: { type: 'string', required: true, description: 'Action title.' },
  subActionsTitles: { type: 'string[]', description: 'Optional secondary lines rendered under the title.' },
  hasError: { type: 'boolean', description: 'Marks the action as failed. Drives the state icon and error message.' },
  errorMessage: { type: 'string', description: 'Error message rendered under the action when hasError is true.' },
});

export const progressProps = defineProps<IProgressProps>({
  title: { type: 'string', description: 'Title, or header, of the progress.' },
  showOverallProgress: { type: 'boolean', description: 'Shows the overall progress indicator.', defaultValue: 'true' },
  showIndeterminateOverallProgress: { type: 'boolean', description: 'Renders the overall progress indicator as indeterminate.', defaultValue: 'false' },
  hideNotStartedActions: { type: 'boolean', description: 'Hides actions that have not started yet.', defaultValue: 'false' },
  actions: {
    type: 'IProgressAction[]',
    required: true,
    description: 'Actions executed in sequence.',
    interfaceDefinition: {
      name: 'IProgressAction',
      properties: [
        { name: 'title', type: 'string', required: true, description: 'Action title.' },
        { name: 'subActionsTitles', type: 'string[]', description: 'Optional secondary lines rendered under the title.' },
        { name: 'hasError', type: 'boolean', description: 'Marks the action as failed.' },
        { name: 'errorMessage', type: 'string', description: 'Error message rendered when hasError is true.' },
      ],
    },
  },
  currentActionIndex: { type: 'number', description: 'Zero-based index of the action that is currently executing. When it equals the number of actions, every action is finished.', defaultValue: '0' },
  height: { type: 'string', description: 'Height of the control. The actions area scrolls when the content overflows.' },
  longRunningText: { type: 'string', description: 'Text displayed while the operation takes longer than expected.' },
  longRunningTextDisplayDelay: { type: 'number', description: 'Delay in milliseconds before longRunningText is displayed.', defaultValue: '0' },
  successIcon: { type: 'React.ReactNode', description: 'Icon shown for finished actions.', defaultValue: 'CheckmarkCircleFilled' },
  errorIcon: { type: 'React.ReactNode', description: 'Icon shown for errored actions.', defaultValue: 'ErrorCircleFilled' },
  inProgressIcon: { type: 'React.ReactNode', description: 'Icon shown for the action in progress. A Fluent UI Spinner is used by default.' },
  strings: { type: 'Partial<IProgressStrings>', description: 'Overrides for the localized strings used by the control.' },
  className: { type: 'string', description: 'Additional class name on the root element.' },
  headerClassName: { type: 'string', description: 'Additional class name on the header element.' },
  actionsContainerClassName: { type: 'string', description: 'Additional class name on the actions container element.' },
  actionClassName: { type: 'string', description: 'Additional class name on every action element.' },
  style: { type: 'React.CSSProperties', description: 'Inline styles for the root element.' },
});

export const placeholderProps = defineProps<IPlaceholderProps>({
  icon: { type: 'React.ReactNode', description: 'Preferred icon: any React node (Fluent UI 9 icon, image, emoji…). Takes precedence over iconName.' },
  iconName: { type: 'string', description: 'PnP-style Office UI Fabric icon name (e.g. "Edit", "Settings", "Page", "Add", "Tune", "Build"). Resolved through a curated map to Fluent UI 9 icons; unknown names fall back to Settings.' },
  iconText: { type: 'React.ReactNode', required: true, description: 'Heading text displayed next to the icon.' },
  description: { type: 'React.ReactNode', description: 'Text description shown under the heading.' },
  badge: { type: 'React.ReactNode', description: 'Badge at the top end of the surface, such as "Not configured".' },
  buttonLabel: { type: 'string', description: 'Label of the configure button.', defaultValue: 'localized "Configure"' },
  onConfigure: { type: '() => void', description: 'Handler invoked on click — typically opens the web part property pane.' },
  hideButton: { type: 'boolean', defaultValue: 'false', description: 'Hide the configure button entirely (e.g. in read mode).' },
  contentClassName: { type: 'string', description: 'Additional class applied to the content zone.' },
  variant: { type: '"default" | "centered" | "compact"', defaultValue: '"default"', description: 'Layout variant.' },
  size: { type: '"small" | "medium" | "large"', defaultValue: '"medium"', description: 'Density preset for padding, icon size, and spacing.' },
  animate: { type: 'boolean', defaultValue: 'true', description: 'Play the entrance fade. The user’s reduced motion preference takes precedence.' },
  footer: { type: 'React.ReactNode', description: 'Extra actions or content rendered next to the configure button.' },
  children: { type: 'React.ReactNode', description: 'Extra content inside the content zone, under the description.' },
  className: { type: 'string', description: 'Additional class name on the root element.' },
  style: { type: 'React.CSSProperties', description: 'Inline styles for the root element.' },
});
