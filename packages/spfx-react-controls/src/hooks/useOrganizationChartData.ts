// Copyright (c) 2026 João Mendes. Licensed under the MIT License.
// See LICENSE in the repository root.

import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { SPFxContext } from "../spfx/SPFxContext";
import { useLogging } from "./useLogging";
import type { IPerson } from "../models/IPerson";
import type { IPeoplePage } from "../models/IPeoplePage";
import type { IPeoplePageRequest } from "../models/IPeoplePageRequest";
import type { IPeopleServiceError } from "../models/IPeopleServiceError";
import type { IOrganizationChartDataProps } from "../models/IOrganizationChartDataProps";
import type { IUseOrganizationChartDataReturn } from "../models/IUseOrganizationChartDataReturn";
import type { TPeopleDataMode } from "../models/TPeopleDataMode";
import type { IGraphRequestClient } from "../models/IGraphRequestClient";
import { PeopleServiceErrorCode } from "../models/PeopleServiceErrorCode";
import { createPeopleServiceError } from "../utils/peopleErrors";
import { isGraphNotFound, toPeopleServiceError } from "../utils/graphErrors";
import {
  isGraphDirectoryEntry,
  mapGraphDirectoryObjectToPerson,
} from "../utils/GraphPersonMapper";
import type { IPersonMappingOptions } from "../models/IPersonMappingOptions";
import { buildUserPhotoUrl } from "../components/PeoplePicker/PeoplePicker.helpers";
import {
  EVENTUAL_CONSISTENCY_HEADERS,
  buildGraphDirectReportsPath,
  buildGraphManagerChainPath,
  buildGraphManagerProbePath,
  buildGraphUserProfilePath,
  clampGraphPageSize,
  extractTopDownManagerChain,
  mapGraphCollectionToPeoplePage,
} from "../utils/graphPeople";
import { resolvePeopleDataMode } from "../utils/peopleDataMode";

/** Default page size for direct reports / peers (mirrors the source widget). */
const DEFAULT_PAGE_SIZE = 20;

/** Empty page returned for expected misses (no manager, no peers). */
const EMPTY_PAGE: IPeoplePage<IPerson> = { items: [], hasMore: false };

// ── Static-mode helpers (pure) ────────────────────────────────────────────

/** In-memory page over an offset-encoded token (`pageFromOffset` writes it). */
function pageFromOffset(
  items: IPerson[],
  pageToken: string | undefined,
  pageSize: number = DEFAULT_PAGE_SIZE,
): IPeoplePage<IPerson> {
  const offset = Math.max(0, Number.parseInt(pageToken ?? "0", 10) || 0);
  const size = clampGraphPageSize(pageSize);
  const slice = items.slice(offset, offset + size);
  const hasMore = offset + size < items.length;
  const page: IPeoplePage<IPerson> = {
    items: slice,
    hasMore,
    totalCount: items.length,
  };
  if (hasMore) {
    page.nextPageToken = String(offset + size);
  }
  return page;
}

/** The manager of `person` within the static collection (undefined if none). */
function staticManagerOf(
  people: IPerson[],
  person: IPerson | undefined,
): IPerson | undefined {
  return person?.managerId
    ? people.find((candidate) => candidate.id === person.managerId)
    : undefined;
}

/** Manager chain above `person`, most senior first; cycle-guarded. */
function staticManagerChain(
  people: IPerson[],
  person: IPerson | undefined,
): IPerson[] {
  const chain: IPerson[] = [];
  const seen = new Set<string>(person ? [person.id] : []);
  let current = staticManagerOf(people, person);
  while (current && !seen.has(current.id)) {
    chain.push(current);
    seen.add(current.id);
    current = staticManagerOf(people, current);
  }
  return chain.reverse();
}

// ── Hook ──────────────────────────────────────────────────────────────────

/**
 * Data hook for the OrganizationChart control: one focal person with
 * their manager, full manager chain and paginable direct reports / peers.
 *
 * Data modes (precedence per {@link resolvePeopleDataMode}):
 * - `custom`: every operation delegates to the `loadData` callbacks.
 * - `static`: everything is derived in memory from the `people` array.
 * - `automatic`: Microsoft Graph through the SPFx context
 *   (`context.msGraphClientFactory.getClient('3')`), reusing the pure
 *   Graph utilities in `utils/graphPeople` (validated request paths,
 *   continuation-token validation, orgContact tagging, typed errors).
 *
 * Stale-response protection: every focal load carries a monotonic token;
 * only the latest one commits state. Expected misses (unknown user, top of
 * house, no peers) resolve with `undefined`/empty pages — never errors.
 */
export function useOrganizationChartData(
  props: IOrganizationChartDataProps,
): IUseOrganizationChartDataReturn {
  const providerContext = useContext(SPFxContext);
  const context = props.context ?? providerContext;
  const { loadData, people, startUserId, cloud } = props;
  const mode: TPeopleDataMode = resolvePeopleDataMode(props);
  const { error: logError } = useLogging("OrganizationChart");

  const [person, setPerson] = useState<IPerson | undefined>(undefined);
  const [manager, setManager] = useState<IPerson | undefined>(undefined);
  const [managers, setManagers] = useState<IPerson[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<IPeopleServiceError | undefined>(
    undefined,
  );

  /** Latest focal-load token; superseded loads never commit. */
  const requestTokenRef = useRef(0);
  /** Last requested user id (refresh target). */
  const selectedUserIdRef = useRef<string | undefined>(undefined);
  /** Mounted guard: unmount invalidates every in-flight load. */
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      requestTokenRef.current += 1;
    };
  }, []);

  const isCurrent = useCallback(
    (token: number) => mountedRef.current && token === requestTokenRef.current,
    [],
  );

  // ── Automatic (Graph) primitives ───────────────────────────────────────

  /**
   * Executes one Graph request. `treatNotFoundAsMiss` converts a 404 into
   * a typed miss (`undefined`); every other failure becomes a typed
   * `IPeopleServiceError`.
   */
  const requestGraph = useCallback(
    async (
      operation: string,
      path: string,
      headers?: Readonly<Record<string, string>>,
      treatNotFoundAsMiss = false,
    ): Promise<unknown | undefined> => {
      if (!context?.msGraphClientFactory) {
        throw createPeopleServiceError(
          PeopleServiceErrorCode.contextUnavailable,
          "No SPFx context is available for the automatic Microsoft Graph data mode. Pass `context`, render inside SPFxControlsProvider, or use the static/custom data modes.",
          { retryable: false },
        );
      }
      const client: IGraphRequestClient =
        await context.msGraphClientFactory.getClient("3");
      let request = client.api(path);
      if (headers) {
        for (const [name, value] of Object.entries(headers)) {
          request = request.header(name, value);
        }
      }
      try {
        return await request.get();
      } catch (caught) {
        if (treatNotFoundAsMiss && isGraphNotFound(caught)) {
          return undefined;
        }
        throw toPeopleServiceError(caught, operation);
      }
    },
    [context],
  );

  /**
   * Mapping options for the automatic mode: every Graph-mapped person
   * carries the SharePoint profile-picture URL, matching the source
   * widget's `photoUrl` enrichment (Graph never sends photos in these
   * projections).
   */
  const mappingOptions = useMemo<IPersonMappingOptions | undefined>(() => {
    const siteUrl = context?.pageContext?.web?.absoluteUrl;
    if (!siteUrl) {
      return undefined;
    }
    return {
      resolvePhotoUrl: (upn: string) =>
        buildUserPhotoUrl(siteUrl, upn),
    };
  }, [context]);

  const loadProfileAutomatic = useCallback(
    async (userId?: string): Promise<IPerson | undefined> =>
      mapGraphDirectoryObjectToPerson(
        await requestGraph(
          "organizationChart.loadProfile",
          buildGraphUserProfilePath(userId),
        ),
        mappingOptions,
      ),
    [requestGraph, mappingOptions],
  );

  const loadManagerAutomatic = useCallback(
    async (userId?: string): Promise<IPerson | undefined> =>
      mapGraphDirectoryObjectToPerson(
        await requestGraph(
          "organizationChart.loadManager",
          buildGraphManagerProbePath(userId),
          undefined,
          true, // 404 = top of house, an expected miss
        ),
        mappingOptions,
      ),
    [requestGraph, mappingOptions],
  );

  const loadManagerChainAutomatic = useCallback(
    async (userId?: string): Promise<IPerson[]> => {
      const payload = await requestGraph(
        "organizationChart.loadManagerChain",
        buildGraphManagerChainPath(userId),
        EVENTUAL_CONSISTENCY_HEADERS,
      );
      return isGraphDirectoryEntry(payload)
        ? extractTopDownManagerChain(payload, mappingOptions)
        : [];
    },
    [requestGraph, mappingOptions],
  );

  const loadDirectReportsAutomatic = useCallback(
    async (
      userId: string | undefined,
      page?: IPeoplePageRequest,
    ): Promise<IPeoplePage<IPerson>> =>
      mapGraphCollectionToPeoplePage(
        await requestGraph(
          "organizationChart.loadDirectReports",
          buildGraphDirectReportsPath(userId, page, cloud),
          EVENTUAL_CONSISTENCY_HEADERS,
        ),
        "directReports",
        mappingOptions,
      ),
    [requestGraph, cloud, mappingOptions],
  );

  // ── Static primitives ──────────────────────────────────────────────────

  const staticPeople = useMemo(() => people ?? [], [people]);

  const staticSubject = useCallback(
    (userId?: string): IPerson | undefined => {
      const id = userId?.trim() || startUserId?.trim() || staticPeople[0]?.id;
      return id
        ? staticPeople.find((candidate) => candidate.id === id)
        : undefined;
    },
    [staticPeople, startUserId],
  );

  /**
   * Resolves the effective person for an operation: an explicit `userId`,
   * else the currently loaded person, else `startUserId` (honored in all
   * three data modes), else the data source's own default (the signed-in
   * user in Graph mode, the first entry in static mode).
   */
  const resolveSubjectId = useCallback(
    (userId?: string): string | undefined =>
      userId?.trim() || person?.id || startUserId?.trim(),
    [person, startUserId],
  );

  // ── Focal load / refresh ───────────────────────────────────────────────

  const selectUser = useCallback(
    async (userId?: string): Promise<void> => {
      const token = ++requestTokenRef.current;
      const effectiveUserId = userId?.trim() || startUserId?.trim();
      selectedUserIdRef.current = effectiveUserId;
      setIsLoading(true);
      setError(undefined);
      try {
        let loadedPerson: IPerson | undefined;
        let loadedManager: IPerson | undefined;
        let loadedChain: IPerson[];

        if (mode === "custom" && loadData) {
          [loadedPerson, loadedManager, loadedChain] = await Promise.all([
            loadData.loadPerson(effectiveUserId),
            loadData.loadManager(effectiveUserId),
            loadData.loadManagerChain(effectiveUserId),
          ]);
        } else if (mode === "static") {
          loadedPerson = staticSubject(effectiveUserId);
          loadedManager = staticManagerOf(staticPeople, loadedPerson);
          loadedChain = staticManagerChain(staticPeople, loadedPerson);
        } else {
          [loadedPerson, loadedManager, loadedChain] = await Promise.all([
            loadProfileAutomatic(effectiveUserId),
            loadManagerAutomatic(effectiveUserId),
            loadManagerChainAutomatic(effectiveUserId),
          ]);
        }

        if (!isCurrent(token)) {
          return;
        }
        setPerson(loadedPerson);
        setManager(loadedManager);
        setManagers(loadedChain);
        setIsLoading(false);
      } catch (caught) {
        if (!isCurrent(token)) {
          return;
        }
        // Errors from custom callbacks are already typed and pass through
        // `toPeopleServiceError` unchanged.
        const typed = toPeopleServiceError(
          caught,
          "organizationChart.loadProfile",
        );
        logError(typed.message, typed);
        setError(typed);
        setIsLoading(false);
      }
    },
    [
      isCurrent,
      loadManagerChainAutomatic,
      loadManagerAutomatic,
      loadProfileAutomatic,
      loadData,
      mode,
      startUserId,
      staticPeople,
      staticSubject,
    ],
  );

  const refresh = useCallback(
    () => selectUser(selectedUserIdRef.current),
    [selectUser],
  );

  // ── Paginated loads ────────────────────────────────────────────────────

  const loadMoreDirectReports = useCallback(
    async (
      userId?: string,
      pageToken?: string,
    ): Promise<IPeoplePage<IPerson> | undefined> => {
      try {
        if (mode === "custom" && loadData) {
          const page: IPeoplePageRequest | undefined = pageToken
            ? { pageToken }
            : undefined;
          return await loadData.loadDirectReports(
            resolveSubjectId(userId),
            page,
          );
        }
        if (mode === "static") {
          const subject = staticSubject(userId);
          if (!subject) {
            return undefined;
          }
          const reports = staticPeople.filter(
            (candidate) => candidate.managerId === subject.id,
          );
          return pageFromOffset(reports, pageToken);
        }
        // Automatic: resolve the subject id first so `me`-scoped default
        // focus can be reported with concrete identifiers.
        const subjectId =
          resolveSubjectId(userId) ?? (await loadProfileAutomatic())?.id;
        return await loadDirectReportsAutomatic(
          subjectId,
          pageToken ? { pageToken } : undefined,
        );
      } catch (caught) {
        setError(
          toPeopleServiceError(caught, "organizationChart.loadDirectReports"),
        );
        return undefined;
      }
    },
    [
      loadDirectReportsAutomatic,
      loadProfileAutomatic,
      loadData,
      mode,
      resolveSubjectId,
      staticPeople,
      staticSubject,
    ],
  );

  const loadMorePeers = useCallback(
    async (
      userId?: string,
      pageToken?: string,
    ): Promise<IPeoplePage<IPerson> | undefined> => {
      try {
        if (mode === "custom" && loadData) {
          const page: IPeoplePageRequest | undefined = pageToken
            ? { pageToken }
            : undefined;
          return await loadData.loadPeers(
            resolveSubjectId(userId),
            page,
          );
        }
        if (mode === "static") {
          const subject = staticSubject(userId);
          if (!subject) {
            return undefined;
          }
          if (!subject.managerId) {
            return EMPTY_PAGE; // top of house has no peers
          }
          const peers = staticPeople.filter(
            (candidate) =>
              candidate.managerId === subject.managerId &&
              candidate.id !== subject.id,
          );
          return pageFromOffset(peers, pageToken);
        }

        // Automatic: peers are the manager's direct reports minus the
        // subject. An orgContact manager is not addressable through
        // user-rooted endpoints, so its "peers" are an empty page.
        // The manager is the *selected person's* manager (correction 4).
        const subjectId =
          resolveSubjectId(userId) ?? (await loadProfileAutomatic())?.id;
        const manager = subjectId
          ? await loadManagerAutomatic(subjectId)
          : undefined;
        if (!manager || manager.personKind === "orgContact") {
          return EMPTY_PAGE;
        }
        const page = await loadDirectReportsAutomatic(
          manager.id,
          pageToken ? { pageToken } : undefined,
        );
        const excludingSelf = subjectId
          ? page.items.filter((candidate) => candidate.id !== subjectId)
          : page.items;
        const result: IPeoplePage<IPerson> = {
          items: excludingSelf,
          hasMore: page.hasMore,
        };
        if (page.nextPageToken) {
          result.nextPageToken = page.nextPageToken;
        }
        // The source widget derives the peer total from the *collection*
        // count (`@odata.count`) minus the subject: the subject is always
        // a member of the manager's direct-report collection, so the total
        // is the collection count minus one. Graph omits `@odata.count`
        // on continuation pages; there is no total to report.
        if (typeof page.totalCount === "number") {
          result.totalCount = Math.max(0, page.totalCount - 1);
        }
        return result;
      } catch (caught) {
        setError(toPeopleServiceError(caught, "organizationChart.loadPeers"));
        return undefined;
      }
    },
    [
      loadDirectReportsAutomatic,
      loadManagerAutomatic,
      loadProfileAutomatic,
      loadData,
      mode,
      resolveSubjectId,
      staticPeople,
      staticSubject,
    ],
  );

  return useMemo(
    () => ({
      person,
      manager,
      managers,
      isLoading,
      error,
      selectUser,
      refresh,
      loadMoreDirectReports,
      loadMorePeers,
    }),
    [
      person,
      manager,
      managers,
      isLoading,
      error,
      selectUser,
      refresh,
      loadMoreDirectReports,
      loadMorePeers,
    ],
  );
}
