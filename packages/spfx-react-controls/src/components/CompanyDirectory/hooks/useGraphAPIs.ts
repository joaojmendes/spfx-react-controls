import * as React from "react";

import { useLogging } from '../../../hooks/useLogging';
import { ErrorType } from '../../../types/loggingTypes';
 

import { BaseComponentContext } from "@microsoft/sp-component-base";
import { MSGraphClientV3 } from "@microsoft/sp-http";
 
import { User } from "@microsoft/microsoft-graph-types";
import { useUtils } from "./useUtils";
import { SORTABLE_USER_PROPERTIES } from '../../OrganizationChart/constants/constants';
import { IUserProfile, IManager, IDirectReport } from "../model/IUserData";

// Types and interfaces
export interface IUseGraphAPIsProps {
  context: BaseComponentContext;
}

export interface IUsersPageResultSimplified {
  users: IUserProfile[];
  hasMore: boolean;
  nextPageToken?: string;
  totalCount?: number;
}

interface IUserGraphListItem {
  "@removed"?: boolean;
  id?: string;
  displayName?: string;
  mail?: string;
  userPrincipalName?: string;
  jobTitle?: string;
  department?: string;
  officeLocation?: string;
  businessPhones?: string[];
  mobilePhone?: string;
  companyName?: string;
  employeeId?: string;
  managerId?: string;
  userType?: string;
  faxNumber?: string;
}

interface IUserGraphPageResponse {
  value?: IUserGraphListItem[];
  "@odata.nextLink"?: string;
  "@odata.count"?: number;
}

export interface IUseGraphAPIsResult {
  getUserProfile: (userId?: string) => Promise<IUserProfile>;
  getUserManager: (userId?: string) => Promise<IManager | undefined>;
  getAllManagers: (userId?: string) => Promise<IManager[]>;
  getUserDirectReports: (
    userId?: string,
    pageSize?: number,
    nextPageToken?: string
  ) => Promise<{
    directReports: IDirectReport[];
    hasMore: boolean;
    nextPageToken?: string;
    totalCount?: number;
  }>;
  getUserPeers: (
    userId?: string,
    pageSize?: number,
    nextPageToken?: string
  ) => Promise<{
    peers: IDirectReport[];
    hasMore: boolean;
    nextPageToken?: string;
    totalCount?: number;
  }>;
  getUserPhoto: (userId?: string) => Promise<string | undefined>;
  searchUsers: (searchTerm: string, top?: number) => Promise<IDirectReport[]>;
  hasDirectReports: (userId: string) => Promise<boolean>;
  getTotalDirectReports: (userId?: string) => Promise<number>;
  getUsers: (
    pageToken?: string,
    pageSize?: number,
    filter?: string,
    sortColumn?: string,
    sortDirection?: "ascending" | "descending"
  ) => Promise<IUsersPageResultSimplified>;
}

const USER_BASE_FIELDS =
  "id,displayName,mail,userPrincipalName,jobTitle,department,officeLocation,businessPhones,mobilePhone,companyName,employeeId,userType";
const USER_EXTENDED_FIELDS = `${USER_BASE_FIELDS},aboutMe,skills`;

const USER_SEARCH_STARTSWITH_PROPERTIES = [
  "city",
  "companyName",
  "country",
  "displayName",
  "employeeId",
  "employeeType",
  "faxNumber",
  "givenName",
  "jobTitle",
  "mail",
  "mailNickname",
  "mobilePhone",
  "officeLocation",
  "onPremisesSamAccountName",
  "onPremisesUserPrincipalName",
  "postalCode",
  "preferredLanguage",
  "state",
  "streetAddress",
  "surname",
  "usageLocation",
  "userPrincipalName",
] as const;

const USER_SEARCH_ENDSWITH_PROPERTIES = [
  "mail",
  "userPrincipalName",
] as const;

const USER_SEARCH_VALUE_VARIANT_PROPERTIES = [
  "displayName",
  "givenName",
  "surname",
  "mail",
  "mailNickname",
  "userPrincipalName",
] as const;

const USER_SEARCH_EQ_PROPERTIES = [
  "department",
] as const;

const SEARCH_VALUE_VARIANT_LIMIT = 8;
const PHONE_SEARCH_MIN_DIGITS = 3;
const PHONE_SEARCH_PAGE_SIZE = 999;

const ODATA_FILTER_MARKERS = [
  " eq ",
  " ne ",
  " ge ",
  " le ",
  " in ",
  " and ",
  " or ",
  "not(",
  "startswith(",
  "endswith(",
  "/any(",
];

function escapeODataStringLiteral(value: string): string {
  return value.trim().replace(/'/g, "''");
}

function toSearchTitleCase(value: string): string {
  return value
    .toLowerCase()
    .replace(/(^|[\s.'_-])([a-z])/g, (_match, prefix: string, letter: string) =>
      `${prefix}${letter.toUpperCase()}`
    );
}

function preserveReplacementCase(match: string, replacement: string): string {
  return match === match.toUpperCase() ? replacement.toUpperCase() : replacement;
}

function getPortugueseDiacriticHints(value: string): string[] {
  return [
    value.replace(/aos\b/gi, (match) =>
      preserveReplacementCase(match, "ãos")
    ),
    value.replace(/oes\b/gi, (match) =>
      preserveReplacementCase(match, "ões")
    ),
    value.replace(/ao\b/gi, (match) => preserveReplacementCase(match, "ão")),
    value.replace(/e\b/gi, (match) => preserveReplacementCase(match, "é")),
  ].filter((variant) => variant !== value);
}

function getEscapedSearchValueVariants(searchTerm: string): string[] {
  const searchValue = searchTerm.trim();
  const variants = new Set<string>();

  [
    searchValue,
    searchValue.toLowerCase(),
    searchValue.toUpperCase(),
    toSearchTitleCase(searchValue),
  ]
    .filter(Boolean)
    .forEach((variant) => variants.add(variant));

  Array.from(variants).forEach((variant) => {
    getPortugueseDiacriticHints(variant).forEach((hint) => variants.add(hint));
  });

  return Array.from(variants)
    .slice(0, SEARCH_VALUE_VARIANT_LIMIT)
    .map(escapeODataStringLiteral);
}

function getPhoneDigits(value: string): string {
  return value.replace(/\D/g, "");
}

function isPhoneSearchTerm(searchTerm: string): boolean {
  const trimmedSearchTerm = searchTerm.trim();
  const digits = getPhoneDigits(trimmedSearchTerm);

  return (
    digits.length >= PHONE_SEARCH_MIN_DIGITS &&
    /^[\d\s()+\-./]+$/.test(trimmedSearchTerm)
  );
}

function getEscapedPhoneSearchValueVariants(searchTerm: string): string[] {
  const trimmedSearchTerm = searchTerm.trim();
  const digits = getPhoneDigits(trimmedSearchTerm);
  const variants = new Set<string>([trimmedSearchTerm, digits]);

  if (trimmedSearchTerm.startsWith("+")) {
    variants.add(`00${digits}`);
  } else if (trimmedSearchTerm.startsWith("00") && digits.length > 2) {
    variants.add(`+${digits.slice(2)}`);
  } else {
    variants.add(`+${digits}`);
    variants.add(`00${digits}`);
  }

  return Array.from(variants).filter(Boolean).map(escapeODataStringLiteral);
}

function buildPhoneSearchFilters(searchTerm: string): string[] {
  if (!isPhoneSearchTerm(searchTerm)) {
    return [];
  }

  return getEscapedPhoneSearchValueVariants(searchTerm).flatMap((searchValue) => [
    buildPropertyFilter("mobilePhone", "startswith", searchValue),
    buildPropertyFilter("faxNumber", "startswith", searchValue),
    `businessPhones/any(b:startswith(b,'${searchValue}'))`,
  ]);
}

function graphUserMatchesPhoneSearch(
  user: IUserGraphListItem,
  searchDigits: string
): boolean {
  return [user.mobilePhone, user.faxNumber, ...(user.businessPhones || [])]
    .filter(Boolean)
    .some((phoneNumber) => getPhoneDigits(phoneNumber || "").includes(searchDigits));
}

function mapGraphUserToProfile(user: IUserGraphListItem): IUserProfile {
  return {
    id: user.id || "",
    displayName: user.displayName || "",
    mail: user.mail || user.userPrincipalName || "",
    userPrincipalName: user.userPrincipalName || "",
    jobTitle: user.jobTitle,
    department: user.department,
    officeLocation: user.officeLocation,
    businessPhones: user.businessPhones,
    mobilePhone: user.mobilePhone,
    companyName: user.companyName,
    employeeId: user.employeeId,
    managerId: user.managerId,
    aboutMe: undefined,
    skills: undefined,
    photoUrl: undefined,
    userType: user.userType || "",
  };
}

function isGuidValue(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value
  );
}

function getExactSearchProperties(searchTerm: string): string[] {
  const properties: string[] = [...USER_SEARCH_EQ_PROPERTIES];
  const normalizedSearchTerm = searchTerm.trim().toLowerCase();

  if (normalizedSearchTerm === "member" || normalizedSearchTerm === "guest") {
    properties.push("userType");
  }

  if (isGuidValue(normalizedSearchTerm)) {
    properties.push("id");
  }

  return properties;
}

function isODataFilterExpression(value: string): boolean {
  const normalizedValue = value.toLowerCase();
  return ODATA_FILTER_MARKERS.some((marker) =>
    normalizedValue.includes(marker)
  );
}

function buildPropertyFilter(
  property: string,
  operator: "eq" | "startswith" | "endswith",
  searchValue: string
): string {
  if (operator === "eq") {
    return `${property} eq '${searchValue}'`;
  }

  return `${operator}(${property},'${searchValue}')`;
}

function buildUserSearchFilter(searchTerm: string): string {
  const [searchValue, ...alternateSearchValues] =
    getEscapedSearchValueVariants(searchTerm);
  const filters = new Set<string>();

  USER_SEARCH_STARTSWITH_PROPERTIES.forEach((property) =>
    filters.add(buildPropertyFilter(property, "startswith", searchValue))
  );
  USER_SEARCH_ENDSWITH_PROPERTIES.forEach((property) =>
    filters.add(buildPropertyFilter(property, "endswith", searchValue))
  );
  getExactSearchProperties(searchTerm).forEach((property) =>
    filters.add(buildPropertyFilter(property, "eq", searchValue))
  );
  buildPhoneSearchFilters(searchTerm).forEach((filter) => filters.add(filter));
  alternateSearchValues.forEach((alternateSearchValue) => {
    USER_SEARCH_VALUE_VARIANT_PROPERTIES.forEach((property) =>
      filters.add(
        buildPropertyFilter(property, "startswith", alternateSearchValue)
      )
    );
  });

  return Array.from(filters).join(" or ");
}

export const useGraphAPIs = ({
  context,
}: IUseGraphAPIsProps): IUseGraphAPIsResult => {
  const { error: logError } = useLogging('CompanyDirectory');
  const { blobToBase64, sanitizeUserData } = useUtils();
  const getGraphClient =
    React.useCallback(async (): Promise<MSGraphClientV3> => {
      if (!context) {
        throw new Error("Context not available");
      }
      const factory =
        (context as BaseComponentContext & { custom?: { spfxContext?: BaseComponentContext } })
          .custom?.spfxContext?.msGraphClientFactory ??
        context.msGraphClientFactory;
      return await factory.getClient("3");
    }, [context]);

  const handleGraphError = React.useCallback(
    (
      error: unknown,
      operation: string,
      additionalContext?: Record<string, unknown>
    ): Error => {
      const graphError = error as Error & { code?: string; status?: number };

      console.error(`Graph API Error in ${operation}:`, error);

      logError(`Error in ${operation}`, graphError, ErrorType.SYSTEM, sanitizeUserData({
          operation,
          errorCode: graphError.code,
          errorStatus: graphError.status,
          errorMessage: graphError.message,
          ...additionalContext,
        }));

      return new Error(`Failed to ${operation}: ${graphError.message}`);
    },
    []
  );

  const getUserPhoto = React.useCallback(
    async (userId?: string): Promise<string | undefined> => {
      try {
        const endpoint = userId
          ? `/users/${userId}/photo/$value`
          : "/me/photo/$value";
        const client = await getGraphClient();

        const photoBlob = await client.api(endpoint).get();

        if (photoBlob instanceof Blob) {
          return await blobToBase64(photoBlob);
        }

        return undefined;
      } catch (error: unknown) {
        const graphError = error as Error & { code?: string; status?: number };

        if (graphError.code === "ImageNotFound" || graphError.status === 404) {
          return undefined;
        }

        console.warn(
          `Could not fetch photo for user ${userId || "current"}:`,
          error
        );
        return undefined;
      }
    },
    []
  );

  const getUserProfile = React.useCallback(
    async (userId?: string): Promise<IUserProfile> => {
      try {
        const endpoint = userId ? `/users/${userId}` : "/me";
        const client = await getGraphClient();

        const response: User = await client
          .api(endpoint)
          .select(USER_EXTENDED_FIELDS)
          .get();

        const userProfile: IUserProfile = {
          id: response.id || "",
          displayName: response.displayName || "",
          mail: response.mail || response.userPrincipalName || "",
          userPrincipalName: response.userPrincipalName || "",
          jobTitle: response.jobTitle || "",
          department: response.department || "",
          officeLocation: response.officeLocation || "",
          businessPhones: response.businessPhones || [],
          mobilePhone: response.mobilePhone || "",
          companyName: response.companyName || "",
          employeeId: response.employeeId || "",
          aboutMe: response.aboutMe || "",
          skills: response.skills || [],
          userType: response.userType || "",
        };

        try {
          userProfile.photoUrl = `${
            context.pageContext.web.absoluteUrl
          }//_layouts/15/userphoto.aspx?size=L&username=${
            response.userPrincipalName || ""
          }`;
        } catch {
          // Photo fetch failure is not critical
        }

        return userProfile;
      } catch (error) {
        throw handleGraphError(error, "getUserProfile", {
          userId: userId || "current",
        });
      }
    },
    []
  );

  const getUserManager = React.useCallback(
    async (userId?: string): Promise<IManager | undefined> => {
      try {
        const endpoint = userId ? `/users/${userId}/manager` : "/me/manager";
        const client = await getGraphClient();

        const response = await client
          .api(endpoint)
          .select(USER_BASE_FIELDS)
          .get();

        if (!response?.id) {
          return undefined;
        }

        const manager: IManager = {
          id: response.id,
          displayName: response.displayName,
          jobTitle: response.jobTitle,
          department: response.department,
          mail: response.mail || response.userPrincipalName || "",
          userPrincipalName: response.userPrincipalName,
        };

        try {
          manager.photoUrl = `${
            context.pageContext.web.absoluteUrl
          }//_layouts/15/userphoto.aspx?size=L&username=${
            response.userPrincipalName || ""
          }`;
        } catch {
        // Photo fetch failure is not critical
        }

        return manager;
      } catch (error: unknown) {
        const graphError = error as Error & { code?: string; status?: number };

        if (
          graphError.code === "Request_ResourceNotFound" ||
          graphError.status === 404
        ) {
          return undefined;
        }

        throw handleGraphError(error, "getUserManager", {
          userId: userId || "current",
        });
      }
    },
    []
  );

  const getTotalDirectReports = React.useCallback(
    async (userId?: string): Promise<number> => {
      try {
        const endpoint = userId
          ? `/users/${userId}/directReports/$count`
          : "/me/directReports/$count";
        const client = await getGraphClient();

        const count = await client
          .api(endpoint)
          .header("ConsistencyLevel", "eventual")
          .get();

        return Number(count) || 0;
      } catch (error: unknown) {
        const graphError = error as Error & { code?: string; status?: number };

        if (
          graphError.code === "Request_ResourceNotFound" ||
          graphError.status === 404
        ) {
          return 0;
        }

        logError(`Could not fetch direct reports count for user ${
            userId || "current"
          }`, error as Error, ErrorType.SYSTEM, sanitizeUserData({
            userId: userId || "current",
            operation: "getTotalDirectReports",
          }));
        return 0;
      }
    },
    [getGraphClient]
  );

  const getAllManagers = React.useCallback(
    async (userId?: string): Promise<IManager[]> => {
      try {
        const endpoint = userId ? `/users/${userId}` : "/me";
        const client = await getGraphClient();

        const response = await client
          .api(endpoint)
          .expand(`manager($levels=max;$select=${USER_BASE_FIELDS})`)
          .select("id,displayName")
          .header("ConsistencyLevel", "eventual")
          .get();

        const managers: IManager[] = [];
        let currentManager = response.manager;

        while (currentManager) {
          const manager: IManager = {
            id: currentManager.id,
            displayName: currentManager.displayName,
            jobTitle: currentManager.jobTitle,
            department: currentManager.department,
            mail: currentManager.mail,
            userPrincipalName: currentManager.userPrincipalName,
          };

          try {
            manager.photoUrl = `${
              context.pageContext.web.absoluteUrl
            }//_layouts/15/userphoto.aspx?size=L&username=${
              currentManager.userPrincipalName || ""
            }`;
          } catch {
          // Photo fetch failure is not critical
          }

          managers.push(manager);
          currentManager = currentManager.manager;
        }

        if (managers.length > 0) {
          try {
            const countPromises = managers.map(async (manager) => {
              try {
                const count = await getTotalDirectReports(manager.id);
                return { managerId: manager.id, count };
              } catch (error) {
                logError(`Failed to get direct reports count for manager ${manager.id}`, error as Error, ErrorType.SYSTEM, sanitizeUserData({
                    managerId: manager.id,
                    operation: "getTotalDirectReports",
                  }));
                return { managerId: manager.id, count: 0 };
              }
            });

            const countResults = await Promise.all(countPromises);

            countResults.forEach(({ managerId, count }) => {
              const manager = managers.find((m) => m.id === managerId);
              if (manager) {
                manager.totalDirectReports = count;
              }
            });
          } catch (error) {
            logError("Error fetching direct reports count for managers", error as Error, ErrorType.SYSTEM, sanitizeUserData({
                operation: "getAllManagers_fetchCounts",
                managersCount: managers.length,
              }));
            managers.forEach((manager) => {
              manager.totalDirectReports = 0;
            });
          }
        }

        return managers.reverse();
      } catch (error: unknown) {
        const graphError = error as Error & { code?: string; status?: number };

        if (
          graphError.code === "Request_ResourceNotFound" ||
          graphError.status === 404
        ) {
          return [];
        }

        throw handleGraphError(error, "getAllManagers", {
          userId: userId || "current",
        });
      }
    },
    [context, getGraphClient, getTotalDirectReports]
  );

  const getUserDirectReports = React.useCallback(
    async (
      userId?: string,
      pageSize: number = 20,
      nextPageToken?: string
    ): Promise<{
      directReports: IDirectReport[];
      hasMore: boolean;
      nextPageToken?: string;
      totalCount?: number;
    }> => {
      try {
        const client = await getGraphClient();
        let response: {
          value?: Array<{
            id: string;
            displayName: string;
            jobTitle?: string;
            department?: string;
            mail?: string;
            userPrincipalName: string;
          }>;
          "@odata.nextLink"?: string;
          "@odata.count"?: number;
        };

        if (nextPageToken) {
          response = await client.api(nextPageToken).get();
        } else {
          const endpoint = userId
            ? `/users/${userId}/directReports`
            : "/me/directReports";
          response = await client
            .api(endpoint)
            .select(USER_BASE_FIELDS)
            .top(pageSize)
            .count(true)
            .get();
        }

        if (!response?.value?.length) {
          return {
            directReports: [],
            hasMore: false,
            nextPageToken: undefined,
            totalCount: response?.["@odata.count"],
          };
        }

        const directReports = await Promise.allSettled(
          response.value.map(
            async (report: {
              id: string;
              displayName: string;
              jobTitle?: string;
              department?: string;
              mail?: string;
              userPrincipalName: string;
            }): Promise<IDirectReport> => {
              const directReport: IDirectReport = {
                id: report.id,
                displayName: report.displayName,
                jobTitle: report.jobTitle,
                department: report.department,
                mail: report.mail || report.userPrincipalName || "",
                userPrincipalName: report.userPrincipalName,
              };

              try {
                directReport.photoUrl = `${
                  context.pageContext.web.absoluteUrl
                }//_layouts/15/userphoto.aspx?size=L&username=${
                  report.userPrincipalName || ""
                }`;
              } catch {
              // Photo fetch failure is not critical
              }

              return directReport;
            }
          )
        );

        return {
          directReports: directReports
            .filter(
              (result: PromiseSettledResult<IDirectReport>) =>
                result.status === "fulfilled"
            )
            .map(
              (result: PromiseSettledResult<IDirectReport>) =>
                (result as PromiseFulfilledResult<IDirectReport>).value
            ),
          hasMore: Boolean(response?.["@odata.nextLink"]),
          nextPageToken: response?.["@odata.nextLink"],
          totalCount: response?.["@odata.count"],
        };
      } catch (error) {
        throw handleGraphError(error, "getUserDirectReports", {
          userId: userId || "current",
        });
      }
    },
    [context]
  );

  const getUserPeers = React.useCallback(
    async (
      userId?: string,
      pageSize: number = 20,
      nextPageToken?: string
    ): Promise<{
      peers: IDirectReport[];
      hasMore: boolean;
      nextPageToken?: string;
      totalCount?: number;
    }> => {
      try {
        const manager = await getUserManager(userId);
        if (!manager) {
          return {
            peers: [],
            hasMore: false,
            nextPageToken: undefined,
            totalCount: 0,
          };
        }

        const result = await getUserDirectReports(
          manager.id,
          pageSize,
          nextPageToken
        );
        const currentUserId = userId || (await getUserProfile()).id;

        const peers = result.directReports.filter(
          (report: IDirectReport) => report.id !== currentUserId
        );

        return {
          peers,
          hasMore: result.hasMore,
          nextPageToken: result.nextPageToken,
          totalCount: result.totalCount ? result.totalCount - 1 : undefined, // Subtract 1 for the current user
        };
      } catch (error) {
        logError("Error fetching user peers", error as Error, ErrorType.SYSTEM, sanitizeUserData({
            userId: userId || "current",
            operation: "getUserPeers",
          }));
        return {
          peers: [],
          hasMore: false,
          nextPageToken: undefined,
          totalCount: 0,
        };
      }
    },
    [getUserManager, getUserDirectReports, getUserProfile]
  );

  const searchUsers = React.useCallback(
    async (searchTerm: string, top: number = 20): Promise<IDirectReport[]> => {
      try {
        const client = await getGraphClient();

        let apiCall = client
          .api("/users")
          .header("ConsistencyLevel", "eventual")
          .count(true);

        if (isODataFilterExpression(searchTerm)) {
          apiCall = apiCall.filter(searchTerm);
        } else {
          apiCall = apiCall.filter(buildUserSearchFilter(searchTerm));
        }

        const response = await apiCall.select(USER_BASE_FIELDS).top(top).get();

        if (!response?.value?.length) {
          return [];
        }

        const users = await Promise.allSettled(
          response.value.map(
            async (user: {
              id: string;
              displayName: string;
              jobTitle?: string;
              department?: string;
              mail?: string;
              userPrincipalName: string;
            }): Promise<IDirectReport> => {
              const userInfo: IDirectReport = {
                id: user.id,
                displayName: user.displayName,
                jobTitle: user.jobTitle,
                department: user.department,
                mail: user.mail,
                userPrincipalName: user.userPrincipalName,
              };

              try {
                userInfo.photoUrl = `${
                  context.pageContext.web.absoluteUrl
                }//_layouts/15/userphoto.aspx?size=L&username=${
                  user.userPrincipalName || ""
                }`;
              } catch {
              // Photo fetch failure is not critical
              }

              return userInfo;
            }
          )
        );

        return users
          .filter(
            (result: PromiseSettledResult<IDirectReport>) =>
              result.status === "fulfilled"
          )
          .map(
            (result: PromiseSettledResult<IDirectReport>) =>
              (result as PromiseFulfilledResult<IDirectReport>).value
          );
      } catch (error) {
        throw handleGraphError(error, "searchUsers", { searchTerm, top });
      }
    },
    [context, getGraphClient, handleGraphError]
  );

  const hasDirectReports = React.useCallback(
    async (userId: string): Promise<boolean> => {
      try {
        const client = await getGraphClient();

        const response = await client
          .api(`/users/${userId}/directReports`)
          .top(1)
          .get();

        return Boolean(response?.value?.length);
      } catch {
        return false;
      }
    },
    []
  );

  const getUsersByPhoneSearch = React.useCallback(
    async (searchTerm: string): Promise<IUsersPageResultSimplified> => {
      const client = await getGraphClient();
      const searchDigits = getPhoneDigits(searchTerm);
      const users: IUserProfile[] = [];
      let nextPageUrl: string | undefined;

      do {
        const request = nextPageUrl
          ? client.api(nextPageUrl)
          : client
              .api("/users")
              .select(`${USER_BASE_FIELDS},faxNumber,managerId`)
              .top(PHONE_SEARCH_PAGE_SIZE);
        const response: IUserGraphPageResponse = await request.get();

        response.value
          ?.filter((user) => !user["@removed"])
          .filter((user) => graphUserMatchesPhoneSearch(user, searchDigits))
          .forEach((user) => users.push(mapGraphUserToProfile(user)));

        nextPageUrl = response["@odata.nextLink"];
      } while (nextPageUrl);

      return {
        users,
        hasMore: false,
        totalCount: users.length,
      };
    },
    [getGraphClient]
  );

  const getUsers = React.useCallback(
    async (
      pageToken?: string,
      pageSize: number = 20,
      filter?: string,
      sortColumn?: string,
      sortDirection: "ascending" | "descending" = "ascending"
    ): Promise<IUsersPageResultSimplified> => {
      try {
        if (
          !pageToken &&
          filter &&
          !filter.includes("$") &&
          !isODataFilterExpression(filter) &&
          isPhoneSearchTerm(filter)
        ) {
          return await getUsersByPhoneSearch(filter);
        }

        const client = await getGraphClient();
        let response: IUserGraphPageResponse;

        if (pageToken) {
          response = await client.api(pageToken).get();
        } else {
          let apiCall = client
            .api("/users")
            .select(`${USER_BASE_FIELDS},managerId`)
            .top(pageSize)
            .count(true);

          if (sortColumn) {
            if (!SORTABLE_USER_PROPERTIES.includes(sortColumn)) {
              logError(`Sort property '${sortColumn}' is not supported by Microsoft Graph API for User objects. Skipping server-side sorting.`, new Error(`Unsupported sort property: ${sortColumn}`), ErrorType.SYSTEM, sanitizeUserData({
                  sortColumn,
                  operation: "getUsers_validateSortColumn",
                }));
            } else {
              const direction = sortDirection === "descending" ? "desc" : "asc";
              apiCall = apiCall.orderby(`${sortColumn} ${direction}`);
            }
          }

          if (filter) {
            apiCall = apiCall.header("ConsistencyLevel", "eventual");

            if (filter.includes("$")) {
              const params = new URLSearchParams(
                filter.startsWith("?") ? filter.slice(1) : filter
              );

              const searchParam = params.get("$search");
              if (searchParam) {
                const searchTerm = searchParam.replace(/^"|"$/g, "");
                if (searchTerm.includes(":")) {
                  apiCall = apiCall.search(`"${searchTerm}"`);
                } else {
                  apiCall = apiCall.filter(buildUserSearchFilter(searchTerm));
                }
              }

              const filterParam = params.get("$filter");
              if (filterParam) {
                apiCall = apiCall.filter(filterParam);
              }

              const orderByParam = params.get("$orderby");
              if (orderByParam) {
                apiCall = apiCall.orderby(orderByParam);
              }
            } else if (
              isODataFilterExpression(filter)
            ) {
              apiCall = apiCall.filter(filter);
            } else {
              apiCall = apiCall.filter(buildUserSearchFilter(filter));
            }
          }

          response = await apiCall.get();
        }

        const users: IUserProfile[] =
          response?.value
            ?.filter((user) => !user["@removed"])
            ?.map(mapGraphUserToProfile) || [];

        return {
          users,
          hasMore: Boolean(response?.["@odata.nextLink"]),
          nextPageToken: response?.["@odata.nextLink"],
          totalCount: response?.["@odata.count"],
        };
      } catch (error) {
        throw handleGraphError(error, "getUsers", {
          pageToken: pageToken ? "present" : "undefined",
          pageSize,
          filter: filter ? filter.substring(0, 100) : "undefined",
        });
      }
    },
    [context, getGraphClient, getUsersByPhoneSearch, handleGraphError, logError]
  );

  if (!context) {
    const errorFn = async (): Promise<never> => {
      throw new Error("Context not available");
    };

    return {
      getUserProfile: errorFn,
      getUserManager: errorFn,
      getAllManagers: errorFn,
      getUserDirectReports: errorFn,
      getUserPeers: errorFn,
      getUserPhoto: errorFn,
      searchUsers: errorFn,
      hasDirectReports: errorFn,
      getTotalDirectReports: errorFn,
      getUsers: errorFn,
    } as IUseGraphAPIsResult;
  }

  return {
    getUserProfile,
    getUserManager,
    getAllManagers,
    getUserDirectReports,
    getUserPeers,
    getUserPhoto,
    searchUsers,
    hasDirectReports,
    getTotalDirectReports,
    getUsers,
  };
};
