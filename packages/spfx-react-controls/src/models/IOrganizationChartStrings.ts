// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * Localizable strings for the `OrganizationChart` control. Mirrors the
 * source widget's `organizationChart` string set; integrated into the
 * library localization defaults (`localization/ILibraryStrings`).
 */
export interface IOrganizationChartStrings {
  /** Placeholder for the employee search input. */
  searchEmployeePlaceholder: string;
  /** Placeholder for the people search input. */
  searchPeoplePlaceholder: string;
  /** Accessible label for the selected users group. */
  selectedUsers: string;
  /** Accessible label for the user search input. */
  selectUsers: string;
  /** Status shown while searching. */
  searching: string;
  /** Status shown while loading more users. */
  loadingMore: string;
  /** Heading of the direct-reports section. */
  showingDirectReports: string;
  /** Heading fragment of the peers section. */
  alsoWorksWith: string;
  /** Attribute label. */
  email: string;
  /** Attribute label. */
  phone: string;
  /** Attribute label. */
  department: string;
  /** Attribute label. */
  location: string;
  /** Tooltip label for the person-card actions button. */
  actions: string;
  startChat: string;
  sendEmail: string;
  makeCall: string;
  startVideoCall: string;
  /** Shown when the control has no data to display. */
  noData?: string;
  /** Title of the properties pane. */
  propertyTitle?: string;
  /** Description of the properties pane. */
  propertyDescription?: string;
  /** Label of the title setting field. */
  title?: string;
}
