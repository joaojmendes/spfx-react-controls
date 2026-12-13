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
import { useIndexedDBCache } from "./useIndexedDB";
import { useOrganizationChartGraphAPI } from "./useOrganizationChartGraphAPI";
import type { IPerson } from "../models/IPerson";
import type { IPeoplePage } from "../models/IPeoplePage";
import type { IPeoplePageRequest } from "../models/IPeoplePageRequest";
import type { IPeopleServiceError } from "../models/IPeopleServiceError";
import type { IOrganizationChartDataProps } from "../models/IOrganizationChartDataProps";
import type {
  IUseOrganizationChartDataReturn,
} from "../models/IUseOrganizationChartDataReturn";
import type { IOrganizationNode } from "../models/IOrganizationNode";
import type { TPeopleDataMode } from "../models/TPeopleDataMode";
import { toPeopleServiceError } from "../utils/graphErrors";
import { toTrustedGraphPath } from "../utils/graphNextLink";
import { clampGraphPageSize } from "../utils/graphPeople";
import { resolvePeopleDataMode } from "../utils/peopleDataMode";

/** Default page size for direct reports / peers (mirrors the source widget). */
const DEFAULT_PAGE_SIZE = 20;

/** Empty page returned for expected misses (no manager, no peers). */
const EMPTY_PAGE: IPeoplePage<IPerson> = { items: [], hasMore: false };

/** Focal user record cached by the source widget (`IUserData.user`). */
interface ICachedOrganizationalUser {
  user: IPerson;
  totalDirectReports: number;
}

/** Source-widget cache retention for the organization-chart user record. */
const ORGANIZATION_USER_CACHE_MAX_AGE_MS = 2 * 60 * 60 * 1000;

/** Cache entry key for the focal user (source `CacheKeys.userData`). */
const getUserCacheKey = (targetUserId?: string): string =>
  `user_${targetUserId || "me"}`;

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
 * - `automatic`: Microsoft Graph through the migrated source widget's data
 *   layer (`useOrganizationChartGraphAPI`), incl. its IndexedDB cache of
 *   the focal user record, manager chain with per-manager report counts
 *   and the source's peers/total-count semantics.
 *
 * Stale-response protection: every focal load carries a monotonic token;
 * only the latest one commits state. Expected misses (unknown user, top of
 * house, no peers) resolve with `undefined`/empty pages — never errors.
 */
export function useOrganizationChartData(
  props: IOrganizationChartDataProps,
): IUseOrganizationChartDataReturn {
  const providerContext = useContext(SPFxContext);
  const { loadData, people, startUserId } = props;
  const mode: TPeopleDataMode = resolvePeopleDataMode(props);

  // Migrated source data layer: all Graph access for automatic mode. The
  // explicit context prop wins; otherwise the SPFxControlsProvider context.
  const graph = useOrganizationChartGraphAPI({
    context: props.context ?? providerContext,
  });

  // Focal-user cache with the source widget's retention semantics
  // (2 hours, entries age out via the mount-time sweep).
  const userCache = useIndexedDBCache<ICachedOrganizationalUser>({
    deleteExpiredOnRead: false,
    maxAgeMs: ORGANIZATION_USER_CACHE_MAX_AGE_MS,
  });

  const [person, setPerson] = useState<IPerson | undefined>(undefined);
  const [manager, setManager] = useState<IPerson | undefined>(undefined);
  const [managers, setManagers] = useState<IPerson[]>([]);
  const [totalDirectReports, setTotalDirectReports] = useState(0);
  const [organizationTree, setOrganizationTree] = useState<
    IOrganizationNode | undefined
  >(undefined);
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

  /**
   * Typed-error commit shared by every mode: a superseded load never
   * commits; the first commit also drops any chart state left by a
   * previous subject.
   */
  const handleTypedFailure = useCallback(
    (typed: IPeopleServiceError, isCurrentToken: () => boolean): boolean => {
      if (!isCurrentToken()) {
        return false;
      }
      setError(typed);
      setPerson(undefined);
      setManager(undefined);
      setManagers([]);
      setTotalDirectReports(0);
      setOrganizationTree(undefined);
      return true;
    },
    [],
  );

  // ── Automatic (Graph) primitives ───────────────────────────────────────

  /**
   * Migrated source composition: the focal user record (profile + total
   * direct reports) from the IndexedDB cache when fresh, otherwise fetched
   * from Graph and cached (source `fetchUserData` with `CacheKeys.userData`
   * and the source cache manager's 2-hour retention).
   */
  const loadUserRecordAutomatic = useCallback(
    async (
      userId?: string,
    ): Promise<ICachedOrganizationalUser> => {
      const cacheKey = getUserCacheKey(userId);
      let cached: ICachedOrganizationalUser | undefined;
      try {
        cached = await userCache.getCachedData(cacheKey);
      } catch {
        cached = undefined; // cache misses never fail the load
      }
      if (cached?.user) {
        return cached;
      }

      const user = await graph.getUserProfile(userId);
      const totalDirectReports = await graph.getTotalDirectReports(userId);
      const record: ICachedOrganizationalUser = { user, totalDirectReports };
      await userCache.setCachedData(cacheKey, record);
      return record;
    },
    [graph, userCache],
  );

  /** Focal load (source fetch order: profile + manager + chain + count). */
  const selectUserAutomatic = useCallback(
    async (
      effectiveUserId: string | undefined,
      isCurrentToken: () => boolean,
    ): Promise<boolean> => {
      try {
        const [record, loadedManager, chain] = await Promise.all([
          loadUserRecordAutomatic(effectiveUserId),
          graph.getUserManager(effectiveUserId),
          graph.getAllManagers(effectiveUserId),
        ]);
        if (!isCurrentToken()) {
          return false;
        }

        const { user, totalDirectReports: loadedCount } = record;
        setPerson(user);
        setManager(loadedManager);
        setManagers(chain);
        setTotalDirectReports(loadedCount);
        setOrganizationTree({
          ...user,
          managerId: loadedManager?.id,
          managers: chain,
          level: 0,
          isExpanded: true,
          hasDirectReports: loadedCount > 0,
          totalDirectReports: loadedCount,
        });
        return true;
      } catch (caught) {
        const typed = toPeopleServiceError(
          caught,
          "organizationChart.fetchUserData",
        );
        return handleTypedFailure(typed, isCurrentToken);
      }
    },
    [graph, loadUserRecordAutomatic],
  );

  /** One page of direct reports through the migrated Graph hook. */
  const loadDirectReportsAutomatic = useCallback(
    async (
      userId: string | undefined,
      page?: IPeoplePageRequest,
    ): Promise<IPeoplePage<IPerson>> => {
      const pageSize = page?.pageSize ?? DEFAULT_PAGE_SIZE;
      if (!page?.pageToken) {
        return graph.getUserDirectReports(userId, pageSize);
      }
      // Library security posture: continuation tokens are validated (host
      // allow-list, /v1.0 root, directReports scope) before reuse — the
      // source widget trusted them verbatim. The subject key stays
      // unconstrained: peers continuation legitimately targets the
      // *manager's* collection while the subject is the peer, and the
      // source reports direct reports without resolving concrete subject
      // ids before the page fetch.
      //
      // An invalid token raises a typed `badRequest` error *before* any
      // Graph request is made; the caller's catch commits it through
      // `error` and resolves `undefined` (the hook's miss contract).
      // The Graph hook validates the token again defensively; it accepts
      // both the absolute `@odata.nextLink` and the already-validated
      // relative path form.
      return graph.getUserDirectReports(userId, pageSize, page.pageToken);
    },
    [graph],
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
          const committed = await selectUserAutomatic(
            effectiveUserId,
            () => isCurrent(token),
          );
          if (!committed) {
            return; // superseded load: state already managed by the winner
          }
          setIsLoading(false);
          return;
        }

        if (!isCurrent(token)) {
          return;
        }
        setPerson(loadedPerson);
        setManager(loadedManager);
        setManagers(loadedChain);
        setTotalDirectReports(0);
        setOrganizationTree(undefined);
        setIsLoading(false);
      } catch (caught) {
        // Errors from custom callbacks are already typed and pass through
        // `toPeopleServiceError` unchanged.
        const typed = toPeopleServiceError(
          caught,
          "organizationChart.fetchUserData",
        );
        if (!handleTypedFailure(typed, () => isCurrent(token))) {
          return;
        }
        setIsLoading(false);
      }
    },
    [
      handleTypedFailure,
      isCurrent,
      selectUserAutomatic,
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
      pageSize?: number,
    ): Promise<IPeoplePage<IPerson> | undefined> => {
      try {
        if (mode === "custom" && loadData) {
          const page: IPeoplePageRequest | undefined =
            pageToken || pageSize
              ? { pageToken, pageSize }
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
          return pageFromOffset(reports, pageToken, pageSize);
        }
        // Automatic: resolve the subject id first so `me`-scoped default
        // focus can be reported with concrete identifiers.
        const subjectId =
          resolveSubjectId(userId) ??
          (await loadUserRecordAutomatic()).user.id;
        return await loadDirectReportsAutomatic(
          subjectId,
          pageToken || pageSize
            ? { pageToken, pageSize }
            : undefined,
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
      loadData,
      loadUserRecordAutomatic,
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
      pageSize?: number,
    ): Promise<IPeoplePage<IPerson> | undefined> => {
      try {
        if (mode === "custom" && loadData) {
          const page: IPeoplePageRequest | undefined =
            pageToken || pageSize
              ? { pageToken, pageSize }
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
          return pageFromOffset(peers, pageToken, pageSize);
        }

        // Automatic: the migrated source composition — peers are the
        // *subject's* manager's direct reports minus the subject, with the
        // source's total = collection count minus the subject. When no
        // subject resolves, the source falls back to `/me` peers.
        //
        // Library security posture: an incoming continuation token is
        // validated (host allow-list, /v1.0 root, directReports scope)
        // *before* the Graph request — the source widget trusted tokens
        // verbatim. Peers tokens are scoped to the *manager's* report
        // collection, so the token subject is left unconstrained. An
        // invalid token raises a typed `badRequest` error committed
        // through `error`; the request is never made. The Graph hook
        // validates the token again defensively; it accepts both the
        // absolute `@odata.nextLink` and the already-validated relative
        // path form.
        const subjectId = resolveSubjectId(userId);
        if (pageToken) {
          toTrustedGraphPath(pageToken);
        }
        return await graph.getUserPeers(
          subjectId,
          pageSize ?? DEFAULT_PAGE_SIZE,
          pageToken,
        );
      } catch (caught) {
        setError(toPeopleServiceError(caught, "organizationChart.loadPeers"));
        return undefined;
      }
    },
    [
      graph,
      loadData,
      loadUserRecordAutomatic,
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
      organizationTree,
      totalDirectReports,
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
      organizationTree,
      totalDirectReports,
      isLoading,
      error,
      selectUser,
      refresh,
      loadMoreDirectReports,
      loadMorePeers,
    ],
  );
}
