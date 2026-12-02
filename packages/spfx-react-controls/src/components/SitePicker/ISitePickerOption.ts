import type { IItemPickerOption } from "../ItemPicker/IItemPickerOption";

/**
 * A selectable SharePoint site.
 *
 * Extends {@link IItemPickerOption} so it can be handed straight to the
 * `ItemPicker` without any adaptation, while keeping the stable Microsoft Graph
 * site identifier and the site metadata the host may need.
 */
export interface ISitePickerOption extends IItemPickerOption {
  /** Stable Microsoft Graph site id (`{hostname},{siteCollectionId},{webId}`). */
  id: string;
  /** Site display name (falls back to the site name when Graph omits it). */
  displayName: string;
  /** Absolute URL of the site. */
  webUrl: string;
  /** Optional site description. */
  description?: string;
}
