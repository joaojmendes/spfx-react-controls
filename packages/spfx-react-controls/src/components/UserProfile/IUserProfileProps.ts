export interface IUserProfileData {
  // Basic Info
  displayName?: string;
  givenName?: string;
  surname?: string;
  // Job / Organization
  jobTitle?: string;
  department?: string;
  companyName?: string;
  employeeId?: string;
  employeeType?: string;
  // Location
  officeLocation?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  streetAddress?: string;
  usageLocation?: string;
  // Contact
  mobilePhone?: string;
  businessPhones?: string[];
  mail?: string;
  otherMails?: string[];
  // Account
  accountEnabled?: boolean;
  userType?: string;
  // Preferences
  preferredLanguage?: string;
  mailNickname?: string;
}

/** Controls which action buttons are shown in the form footer. */
export enum UserProfileMode {
  New = 'new',
  Edit = 'edit',
}

export interface IUserProfileProps {

  // list of field can be upºdated/created. This is used to show only relevant fields for the current user and reduce noise. The component supports all fields in IUserProfileData but you can choose to show only a subset.
  fields?: (keyof IUserProfileData)[];
  /**
   * Current user data to display and edit. When this prop changes the form
   * resets to the new values.
   */
  userData?: IUserProfileData;

  /**
   * Show skeleton loader while the caller is fetching the initial data.
   */
  isLoadingData?: boolean;

  /**
   * CSS class name applied to the scrollable container.
   */
  className?: string;

  /**
   * 'new'  → shows the Create button (requires canCreate=true).
   * 'edit' → shows the Update and Delete buttons (requires canUpdate / canDelete).
   */
  mode: UserProfileMode;

  /** Show the Create button (only relevant when mode='new'). Default: false. */
  canCreate?: boolean;

  /** Show the Update button (only relevant when mode='edit'). Default: false. */
  canUpdate?: boolean;

  /** Show the Delete button (only relevant when mode='edit'). Default: false. */
  canDelete?: boolean;

  /**
   * Called in 'new' mode when the user clicks Create.
   * If a Promise is returned the component shows an internal progress indicator.
   */
  onCreate?: (data: IUserProfileData) => void | Promise<void>;

  /**
   * Called in 'edit' mode when the user clicks Update.
   * If a Promise is returned the component shows an internal progress indicator.
   */
  onUpdate?: (data: IUserProfileData) => void | Promise<void>;

  /**
   * Called in 'edit' mode when the user clicks Delete.
   * If a Promise is returned the component shows an internal progress indicator.
   */
  onDelete?: () => void | Promise<void>;

  /**
   * Called when the user clicks Reset. The form reverts internally;
   * use this to react externally (e.g., clear an error banner).
   */
  onReset?: () => void;
}
