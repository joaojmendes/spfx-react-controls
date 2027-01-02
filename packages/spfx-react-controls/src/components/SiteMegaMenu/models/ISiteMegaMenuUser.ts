/** Signed-in user and account links shown by the SiteMegaMenu account popup. */
export interface ISiteMegaMenuUser {
  displayName: string;
  email: string;
  photoUrl: string;
  signOutUrl: string;
  switchAccountUrl: string;
  accountUrl: string;
  /** Omitted when the page has no Microsoft Entra identity. */
  profileUrl?: string;
}
