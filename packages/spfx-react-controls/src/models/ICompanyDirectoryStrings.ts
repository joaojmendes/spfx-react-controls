// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

/**
 * Strings for the CompanyDirectory control.
 *
 * Values mirror the m365-widgets `companyDirectory` widget strings so the
 * migrated control renders exactly like the original widget.
 */
export interface ICompanyDirectoryStrings {
  /** Title of the properties pane. */
  propertyTitle: string;
  /** Description of the properties pane. */
  propertyDescription: string;
  /** Placeholder for the employee search input. */
  searchEmployees: string;
  /** Status shown while searching. */
  searching: string;
  /** Prefix shown above the search results. */
  showingSearchResultsFor: string;
  /** Label of the grid layout toggle option. */
  gridLayout: string;
  /** Label of the list layout toggle option. */
  listLayout: string;
  /** Message shown when a user fails to load. */
  userLoadingError: string;
  /** Tooltip label for the person-card actions button. */
  actions: string;
  startChat: string;
  sendEmail: string;
  email: string;
  makeCall: string;
  startVideoCall: string;
  /** Attribute label. */
  department: string;
  /** Attribute label. */
  location: string;
  /** Attribute label. */
  phone: string;
  /** Heading of the direct-reports section. */
  directReports: string;
  /** Fallback job title text. */
  jobTitleNotDefined: string;
  /** '{0} more option' fragment. */
  moreOption: string;
  /** Fallback criteria text. */
  yourSearchCriteria: string;
  /** Attribute label / column header. */
  name: string;
  /** Attribute label. */
  mobile: string;
  /** Attribute label. */
  office: string;
  /** Attribute label. */
  userType: string;
  /** Error shown when a search fails. */
  searchFailed: string;
}
