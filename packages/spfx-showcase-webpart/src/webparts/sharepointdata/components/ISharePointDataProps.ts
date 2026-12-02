import type { BaseComponentContext } from '@microsoft/sp-component-base';

export interface ISharePointDataProps {
  /** Web part property pane description. */
  description: string;
  /** Whether the current SharePoint theme is inverted (dark). */
  isDarkTheme: boolean;
  /** Human readable hosting environment (SharePoint, Teams, Outlook, ...). */
  environmentMessage: string;
  /** Display name of the signed-in user. */
  userDisplayName: string;
  /** SPFx context forwarded to `SPFxControlsProvider`. */
  context: BaseComponentContext;
  /** Graph site id used by the activity feed demo. */
  activitySiteId: string;
  /** List id used by the activity feed demo. */
  activityListId: string;
  /** List item id used by the activity feed demo. */
  activityItemId: string;
  /** Term set id whose terms are offered by the TaxonomyPicker demo. */
  taxonomyTermSetId?: string;
  /** List id whose item attachments are shown by the ListItemAttachments demo. */
  attachmentsListId?: string;
  /** List item id whose attachments are shown by the ListItemAttachments demo. */
  attachmentsItemId?: string;
  /** List id whose item comments are shown by the ListItemComments demo. */
  commentsListId?: string;
  /** List item id whose comments are shown by the ListItemComments demo. */
  commentsItemId?: string;
}
