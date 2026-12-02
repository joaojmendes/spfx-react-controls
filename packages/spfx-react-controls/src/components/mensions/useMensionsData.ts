import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { GraphUser } from './IMensionsProps';
import { useLogging } from '../../hooks/useLogging';
import { useUserCardStrings } from '../../localization';

/** Default number of suggestions requested from Microsoft Graph. */
export const DEFAULT_MAX_SUGGESTIONS = 10;

/** Default debounce delay (ms) applied to the mention query. */
export const DEFAULT_DEBOUNCE_MS = 250;

/** Maximum number of cached queries kept per authentication context. */
const CACHE_LIMIT = 50;

/** Message surfaced to the user when the Graph request fails. */
const ERROR_MESSAGE = 'Unable to load users. Please try again.';

/** Options accepted by {@link useMensionsData}. */
export interface IUseMensionsDataOptions {
  /** SPFx context used to obtain the Microsoft Graph client. */
  context?: BaseComponentContext;
  /** Maximum number of suggestions to request. Defaults to {@link DEFAULT_MAX_SUGGESTIONS}. */
  maxSuggestions?: number;
  /** Optional consumer filter applied to the Graph results. */
  userFilter?: (user: GraphUser, query: string) => boolean;
  /** Debounce delay (ms) applied to {@link IUseMensionsDataReturn.search}. */
  debounceMs?: number;
  /** Graph override used by tests and custom routing. */
  fetchUsers?: (query: string, top: number) => Promise<GraphUser[]>;
}

/** Return value of {@link useMensionsData}. */
export interface IUseMensionsDataReturn {
  /** Users matching the current query, sorted by display name. */
  suggestions: GraphUser[];
  /** `true` while the current query is being resolved. */
  isLoading: boolean;
  /** Error message when the last request failed. */
  error: string | undefined;
  /** `true` once a query has produced a result (including an empty one). */
  hasSearched: boolean;
  /** Schedules a debounced lookup for the given query. */
  search: (query: string) => void;
  /** Cancels pending work and clears the current results. */
  reset: () => void;
  /** Re-runs the last query immediately, bypassing the debounce. */
  retry: () => void;
}

/**
 * Builds the Microsoft Graph `/users` request for a mention query.
 *
 * An empty query falls back to an alphabetical discovery page so the popup can
 * show suggestions as soon as the mention character is typed. Non-empty queries
 * use `startswith` filters, with OData single quotes escaped so user input can
 * never break out of the literal.
 */
export function buildUsersRequest(query: string, top: number): string {
  const select = '$select=id,displayName,mail,userPrincipalName,givenName,surname';
  const trimmed = query.trim();

  if (!trimmed) {
    return `/users?${select}&$orderby=displayName&$top=${top}`;
  }

  const literal = trimmed.replace(/'/g, "''");
  const filter = [
    `startswith(displayName,'${literal}')`,
    `startswith(mail,'${literal}')`,
    `startswith(userPrincipalName,'${literal}')`,
    `startswith(givenName,'${literal}')`,
    `startswith(surname,'${literal}')`,
  ].join(' or ');

  return `/users?${select}&$filter=${filter}&$top=${top}`;
}

/**
 * Owns the Microsoft Graph user lookup used by the mentions popup.
 *
 * The hook is deliberately defensive: it debounces input, discards stale
 * responses through a monotonic request token, cancels pending work on unmount
 * and caches results per authentication context so reopening the popup never
 * re-issues an identical request.
 */
export function useMensionsData(options: IUseMensionsDataOptions = {}): IUseMensionsDataReturn {
  const {
    context,
    maxSuggestions = DEFAULT_MAX_SUGGESTIONS,
    userFilter,
    debounceMs = DEFAULT_DEBOUNCE_MS,
    fetchUsers,
  } = options;

  const userCardStrings = useUserCardStrings();
  const { error: logError } = useLogging('Mensions');

  const [suggestions, setSuggestions] = useState<GraphUser[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | undefined>(undefined);
  const [hasSearched, setHasSearched] = useState(false);

  /** Monotonic token used to discard responses that no longer own the query. */
  const requestTokenRef = useRef(0);
  /** Pending debounce timer. */
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Tracks whether the component is still mounted. */
  const mountedRef = useRef(true);
  /** Last query dispatched, used by {@link IUseMensionsDataReturn.retry}. */
  const lastQueryRef = useRef('');
  /** Bounded, authentication-context-scoped result cache. */
  const cacheRef = useRef<Map<string, GraphUser[]>>(new Map());

  // `useLogging` and the localization hooks return new identities on every
  // render. Keeping them in refs stops them from invalidating the callbacks
  // below, which is what previously caused the popup to re-fetch on each render.
  const logErrorRef = useRef(logError);
  const unknownUserRef = useRef(userCardStrings.unknownUser);
  const userFilterRef = useRef(userFilter);
  const fetchUsersRef = useRef(fetchUsers);

  useEffect(() => {
    logErrorRef.current = logError;
    unknownUserRef.current = userCardStrings.unknownUser;
    userFilterRef.current = userFilter;
    fetchUsersRef.current = fetchUsers;
  });

  /** Cache namespace: results must never leak across authentication contexts. */
  const contextKey = context?.instanceId ?? 'no-context';

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  // A different web/user means every cached page is invalid.
  useEffect(() => {
    cacheRef.current.clear();
  }, [contextKey]);

  const runQuery = useCallback(
    async (query: string): Promise<void> => {
      lastQueryRef.current = query;

      const cacheKey = `${contextKey}|${query}|${maxSuggestions}`;
      const cached = cacheRef.current.get(cacheKey);

      if (cached) {
        // Refresh the insertion order so the entry counts as recently used.
        cacheRef.current.delete(cacheKey);
        cacheRef.current.set(cacheKey, cached);
        requestTokenRef.current += 1;
        setSuggestions(cached);
        setError(undefined);
        setIsLoading(false);
        setHasSearched(true);
        return;
      }

      const token = ++requestTokenRef.current;
      setIsLoading(true);
      setError(undefined);

      try {
        const users = fetchUsersRef.current
          ? await fetchUsersRef.current(query, maxSuggestions)
          : await fetchUsersWithGraph(context, query, maxSuggestions, unknownUserRef.current);

        if (!mountedRef.current || token !== requestTokenRef.current) return;

        const filter = userFilterRef.current;
        const filtered = filter ? users.filter((user) => filter(user, query)) : users;
        const sorted = [...filtered].sort((a, b) => a.displayName.localeCompare(b.displayName));

        cacheRef.current.set(cacheKey, sorted);
        if (cacheRef.current.size > CACHE_LIMIT) {
          const oldest = cacheRef.current.keys().next();
          if (!oldest.done) cacheRef.current.delete(oldest.value);
        }

        setSuggestions(sorted);
        setHasSearched(true);
      } catch (caught) {
        if (!mountedRef.current || token !== requestTokenRef.current) return;
        logErrorRef.current(
          'Failed to load mention suggestions',
          caught instanceof Error ? caught : undefined,
        );
        setSuggestions([]);
        setError(ERROR_MESSAGE);
        setHasSearched(true);
      } finally {
        if (token === requestTokenRef.current && mountedRef.current) setIsLoading(false);
      }
    },
    [context, contextKey, maxSuggestions],
  );

  const search = useCallback(
    (query: string): void => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        debounceRef.current = null;
        void runQuery(query.trim());
      }, debounceMs);
    },
    [debounceMs, runQuery],
  );

  const reset = useCallback((): void => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    // Invalidate any in-flight response so it cannot repopulate the list.
    requestTokenRef.current += 1;
    lastQueryRef.current = '';
    setSuggestions([]);
    setError(undefined);
    setIsLoading(false);
    setHasSearched(false);
  }, []);

  const retry = useCallback((): void => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    void runQuery(lastQueryRef.current);
  }, [runQuery]);

  return useMemo(
    () => ({ suggestions, isLoading, error, hasSearched, search, reset, retry }),
    [suggestions, isLoading, error, hasSearched, search, reset, retry],
  );
}

/**
 * Calls `/users` through the SPFx Graph client factory using delegated
 * permissions, so results are trimmed to what the signed-in user can see.
 */
async function fetchUsersWithGraph(
  context: BaseComponentContext | undefined,
  query: string,
  top: number,
  unknownUser: string,
): Promise<GraphUser[]> {
  if (!context) {
    throw new Error('SPFx context is not available. Wrap the control in SPFxControlsProvider.');
  }

  const client = await context.msGraphClientFactory.getClient('3');
  const response: unknown = await client.api(buildUsersRequest(query, top)).get();
  const value = (response as { value?: unknown } | undefined)?.value;
  const users = Array.isArray(value) ? (value as GraphUser[]) : [];
  const webUrl = context.pageContext?.web?.absoluteUrl ?? '';

  return users
    .map((user) => {
      const account = user.mail || user.userPrincipalName || '';
      return {
        id: user.id || '',
        displayName: user.displayName || user.userPrincipalName || unknownUser,
        mail: account,
        userPrincipalName: user.userPrincipalName,
        givenName: user.givenName,
        surname: user.surname,
        avatar: webUrl && account
          ? `${webUrl}/_layouts/15/userphoto.aspx?size=S&accountname=${encodeURIComponent(account)}`
          : undefined,
      };
    })
    .filter((user) => user.id && user.displayName);
}
