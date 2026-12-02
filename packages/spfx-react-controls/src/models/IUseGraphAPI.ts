import type { User } from '@microsoft/microsoft-graph-types';

export interface IUserInfo {
  displayName?: string;
  email?: string;
  jobTitle?: string;
  officeLocation?: string;
  mobilePhone?: string;
  businessPhones?: string[];
}

export interface IUseGraphAPIReturn {
  /**
   * Fetch a single user by their Azure AD object ID or UPN.
   * @param userId - Azure AD object ID or user principal name.
   * @returns The Graph `User` object, or `null` if not found.
   */
  getUser: (userId: string) => Promise<User | null>;
  /**
   * Fetch the currently signed-in user's full Graph profile.
   * @returns The Graph `User` object for the current user, or `null`.
   */
  getCurrentUser: () => Promise<User | null>;
  /**
   * Search for users by display name or UPN prefix.
   * @param query - Search string.
   * @param top - Maximum number of results to return. Defaults to `10`.
   * @returns An array of matching Graph `User` objects.
   */
  searchUsers: (query: string, top?: number) => Promise<User[]>;
  /**
   * Retrieve a user's profile photo as a blob object URL.
   * @param userId - Azure AD object ID or UPN of the target user.
   * @returns An object URL string, or `null` if no photo is available.
   */
  getUserPhoto: (userId: string) => Promise<string | null>;
}

