export interface IRecentlySharedUser {
  id?: string;
  displayName: string;
  /** URL to the user's profile photo */
  imageUrl?: string;
}

export interface IRecentlySharedItem {
  id?: string;
  title: string;
  /** Container name, site, or any secondary label */
  subtitle?: string;
  /** URL to a file-type icon, data-URI, or raw SVG string */
  iconUrl?: string;
  /** URL opened when the card is clicked */
  url?: string;
  /** ISO 8601 date-time string of when the item was last shared */
  lastSharedDateTime?: string;
  /** Display name of the person who shared the item */
  sharedBy?: string;
  /** Users this document was shared with. When provided, renders a horizontal AvatarGroup in the card. */
  sharedWith?: IRecentlySharedUser[];
}
