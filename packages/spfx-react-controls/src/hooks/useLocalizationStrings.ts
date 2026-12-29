import { useContext, createContext, useMemo } from 'react';
import { ILibraryStrings } from '../localization/ILibraryStrings';
import { en } from '../localization/defaults/en';
import type { ILocalizationContext } from '../models/IUseLocalizationStrings';

export type { ILocalizationContext } from '../models/IUseLocalizationStrings';

export const LocalizationContext = createContext<ILocalizationContext | undefined>(undefined);

// ─── Core Hooks ─────────────────────────────────────────────────

/**
 * Hook to access the full localization context
 * Returns undefined if not within a LocalizationProvider
 */
export const useLocalization = (): ILocalizationContext | undefined => {
  return useContext(LocalizationContext);
};

/**
 * Hook to access all resolved strings for the current locale
 * Falls back to English defaults if no LocalizationProvider is present
 */
export const useStrings = (): ILibraryStrings => {
  const ctx = useContext(LocalizationContext);
  return ctx?.strings ?? en;
};

/**
 * Hook to access strings for a specific component namespace
 * Falls back to English defaults if no LocalizationProvider is present
 *
 * @param namespace - The component namespace key
 *
 * @example
 * ```tsx
 * const kpiStrings = useComponentStrings('kpi');
 * // kpiStrings.noDescription, kpiStrings.onTrack, etc.
 * ```
 */
export function useComponentStrings<K extends keyof ILibraryStrings>(namespace: K): ILibraryStrings[K] {
  const strings = useStrings();
  return strings[namespace];
}

function isStringRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function useMergedComponentStrings<K extends keyof ILibraryStrings>(
  namespace: K,
): NonNullable<ILibraryStrings[K]> {
  const strings = useStrings();
  const fallback = en[namespace];
  const current = strings[namespace];

  // Memoized so the returned namespace keeps a stable object identity
  // across renders (consumers such as the Service Health socket hook use
  // the strings object as an effect dependency).
  return useMemo(() => {
    if (isStringRecord(fallback) && isStringRecord(current)) {
      return Object.assign({}, fallback, current) as NonNullable<ILibraryStrings[K]>;
    }

    return (current ?? fallback) as NonNullable<ILibraryStrings[K]>;
  }, [fallback, current]);
}

// ─── Convenience Hooks ──────────────────────────────────────────

/** Hook for KPI strings */
export const useKpiStrings = () => useComponentStrings('kpi');

/** Hook for NoKpis strings */
export const useNoKpiStrings = () => useComponentStrings('noKpis');

/** Hook for Calendar strings */
export const useCalendarStrings = () => useComponentStrings('calendar');

/** Hook for Mentions/Chat strings */
export const useMensionsStrings = () => useMergedComponentStrings('mensions');

/** Hook for exported Mentions example strings */
export const useMensionsExampleStrings = () => useMergedComponentStrings('mensionsExample');

/** Hook for Share Dialog strings */
export const useShareDialogStrings = () => useComponentStrings('shareDialog');

/** Hook for Common strings */
export const useCommonStrings = () => useMergedComponentStrings('common');

/** Hook for User Card / Presence strings */
export const useUserCardStrings = () => useComponentStrings('userCard');

/** Hook for Dashboard strings */
export const useDashboardStrings = () => useMergedComponentStrings('dashboard');

/** Hook for AI Assistant strings */
export const useAIAssistantStrings = () => useMergedComponentStrings('aiAssistant');

/** Hook for provider-agnostic AI Chat strings */
export const useAiChatStrings = () => useMergedComponentStrings('aiChat');

/** Hook for ButtonMenu strings */
export const useButtonMenuStrings = () => useMergedComponentStrings('buttonMenu');

/** Hook for MegaMenu strings */
export const useMegaMenuStrings = () => useMergedComponentStrings('megaMenu');

/** Hook for GanttChart strings */
export const useGanttChartStrings = () => useMergedComponentStrings('ganttChart');

/** Hook for World Map strings */
export const useWorldMapStrings = () => useMergedComponentStrings('worldMap');

/** Hook for Location Picker strings */
export const useLocationPickerStrings = () => useMergedComponentStrings('locationPicker');

/** Hook for AI Search Control strings */
export const useAISearchControlStrings = () => useComponentStrings('aiSearchControl');

/** Hook for exported AI Search icon example strings */
export const useAISearchIconExampleStrings = () => useMergedComponentStrings('aiSearchIconExample');

/** Hook for Item Picker strings */
export const useItemPickerStrings = () => useComponentStrings('itemPicker');

/** Hook for People Picker strings */
export const usePeoplePickerStrings = () => useMergedComponentStrings('peoplePicker');

/** Hook for List Item Activity strings */
export const useListItemActivityStrings = () => useComponentStrings('listItemActivity');

/** Hook for List Item Attachments strings */
export const useListItemAttachmentsStrings = () =>
  useMergedComponentStrings('listItemAttachments');

/** Hook for List Item Comments strings */
export const useListItemCommentsStrings = () =>
  useMergedComponentStrings('listItemComments');

/** Hook for Input Field strings */
export const useInputFieldStrings = () => useComponentStrings('inputField');

/** Hook for Search Control strings */
export const useSearchControlStrings = () => useComponentStrings('searchControl');

/** Hook for Mermaid Diagram strings */
export const useMermaidDiagramStrings = () => useMergedComponentStrings('mermaidDiagram');

/** Hook for Dropzone strings */
export const useDropzoneStrings = () => useComponentStrings('dropzone');

/** Hook for RichTextEditor strings */
export const useRichTextEditorStrings = () => useComponentStrings('richTextEditor');

/** Hook for CompactCalendar strings */
export const useCompactCalendarStrings = () => useMergedComponentStrings('compactCalendar');

/** Hook for SharePoint / OneDrive file picker strings */
export const useSPFilePickerStrings = () => useMergedComponentStrings('spFilePicker');

/** Hook for FolderPicker strings */
export const useFolderPickerStrings = () => useMergedComponentStrings('folderPicker');

/** Hook for TaxonomyPicker strings */
export const useTaxonomyPickerStrings = () => useMergedComponentStrings('taxonomyPicker');

/** Hook for ContentTypePicker strings */
export const useContentTypePickerStrings = () => useMergedComponentStrings('contentTypePicker');

/** Hook for Spotlight strings */
export const useSpotlightStrings = () => useMergedComponentStrings('spotlight');

/** Hook for Placeholder strings */
export const usePlaceholderStrings = () => useMergedComponentStrings('placeholder');

/** Hook for ColorPicker strings */
export const useColorPickerStrings = () => useMergedComponentStrings('colorPicker');

/** Hook for PhotoAlbum strings */
export const usePhotoAlbumStrings = () => useMergedComponentStrings('photoAlbum');

/** Hook for PdfViewer strings */
export const usePdfViewerStrings = () => useMergedComponentStrings('pdfViewer');

/** Hook for QRCode strings */
export const useQRCodeStrings = () => useMergedComponentStrings('qrCode');

/** Hook for DetailsList strings */
export const useDetailsListStrings = () => useMergedComponentStrings('detailsList');

/** Hook for TextControl strings */
export const useTextControlStrings = () => useMergedComponentStrings('textControl');

/** Hook for HeatMap strings */
export const useHeatMapStrings = () => useMergedComponentStrings('heatMap');

/** Hook for Progress strings */
export const useCallToActionGroupStrings = () => useMergedComponentStrings('callToActionGroup');

/** Hook for ThemeManager / ThemePicker strings */
export const useThemeManagerStrings = () => useComponentStrings('themeManager');

/** Hook for SiteMegaMenu strings */
export const useSiteMegaMenuStrings = () => useComponentStrings('siteMegaMenu');

/**
 * Hook for M365 Service Health widget strings (private SiteMegaMenu widget).
 * Merged with the English defaults so host providers that predate the
 * m365ServiceHealth namespace keep resolving the widget texts.
 */
export const useM365ServiceHealthStrings = () => useMergedComponentStrings('m365ServiceHealth');

export const useProgressStrings = () => useMergedComponentStrings('progress');

/** Hook for Survey strings */
export const useSurveyStrings = () => useMergedComponentStrings('survey');

/** Hook for RichTextEditor image crop strings */
export const useRichTextEditorCropStrings = () => useMergedComponentStrings('richTextEditorCrop');

/** Hook for NewsFeed strings */
export const useNewsFeedStrings = () => useComponentStrings('newsFeed');

/** Hook for NewsTrendingFeed strings */
export const useNewsTrendingFeedStrings = () => useComponentStrings('newsTrendingFeed');

/** Hook for EventCard / EventBigCard / EventCardCompact / EventCardMeta strings */
export const useEventCardStrings = () => useMergedComponentStrings('eventCard');

/** Hook for EventFeed layout strings (agenda, grouped, kanban, split) */
export const useEventFeedStrings = () => useMergedComponentStrings('eventFeed');

/** Hook for Apps control strings */
export const useAppsStrings = () => {
  return useMergedComponentStrings('apps');
};

/** Hook for Task strings */
export const useTaskStrings = () => {
  return useMergedComponentStrings('task');
};

/** Hook for MyTeam strings */
export const useMyTeamStrings = () => {
  return useMergedComponentStrings('myTeam');
};

/** Hook for OrganizationChart strings */
export const useOrganizationChartStrings = () => {
  return useMergedComponentStrings('organizationChart');
};

/** Hook for CompanyDirectory strings */
export const useCompanyDirectoryStrings = () => {
  return useMergedComponentStrings('companyDirectory');
};

/** Hook for Recently Used Insights strings */
export const useRecentlyUsedInsightsStrings = () => {
  return useMergedComponentStrings('recentlyUsedInsights');
};

/** Hook for Recently Shared Insights strings */
export const useRecentlySharedInsightsStrings = () => {
  return useMergedComponentStrings('recentlySharedInsights');
};

/** Hook for Trending Insights strings */
export const useTrendingInsightsStrings = () => {
  return useMergedComponentStrings('trendingInsights');
};

/** Hook for ListView strings */
export const useListViewStrings = () => useMergedComponentStrings('listView');

/** Hook for CloudDrive strings */
export const useCloudDriveStrings = () => useMergedComponentStrings('cloudDrive');

/** Hook for Email card/list strings */
export const useEmailStrings = () => useMergedComponentStrings('email');

/** Hook for EmojiPicker strings */
export const useEmojiPickerStrings = () => useMergedComponentStrings('emojiPicker');

/** Hook for IconPicker strings */
export const useIconPickerStrings = () => useMergedComponentStrings('iconPicker');

/** Hook for Anniversaries strings */
export const useAnniversariesStrings = () => useMergedComponentStrings('anniversaries');

/** Hook for UserProfile strings */
export const useUserProfileStrings = () => useMergedComponentStrings('userProfile');

/** Hook for NewsStats strings */
export const useNewsStatsStrings = () => useMergedComponentStrings('newsStats');

/** Hook for shared date/time select control strings */
export const useSelectControlsStrings = () => useMergedComponentStrings('selectControls');

/** Hook for MyLicenses strings */
export const useMyLicensesStrings = () => useMergedComponentStrings('myLicenses');

/** Hook for Teams strings */
export const useTeamsStrings = () => useMergedComponentStrings('teams');

/** Hook for UserGroups strings */
export const useUserGroupsStrings = () => useMergedComponentStrings('userGroups');
