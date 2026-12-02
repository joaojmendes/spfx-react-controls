import * as React from 'react';
import type { User } from '@microsoft/microsoft-graph-types';
import { useSPFxContext } from '@spteck/spfx-react-controls/spfx';

export interface IShowcaseData {
  /** Signed-in user as returned by `/me`. */
  currentUser: User | undefined;
  /** Manager of the signed-in user, when the tenant exposes one. */
  manager: User | undefined;
  /** Direct reports of the signed-in user. */
  directReports: User[];
  /** A small page of directory users used by the stacked-avatars demo. */
  colleagues: User[];
  /** `true` while the initial batch of Graph requests is in flight. */
  isLoading: boolean;
  /** Human readable error message, or `undefined` when everything succeeded. */
  error: string | undefined;
  /** Re-runs every request. */
  reload: () => void;
}

const USER_SELECT = [
  'id',
  'displayName',
  'givenName',
  'surname',
  'jobTitle',
  'department',
  'companyName',
  'officeLocation',
  'city',
  'country',
  'mail',
  'userPrincipalName',
  'mobilePhone',
  'businessPhones',
].join(',');

interface IGraphCollection<T> {
  value?: T[];
}

const readCollection = <T,>(payload: unknown): T[] => {
  if (payload === null || typeof payload !== 'object') {
    return [];
  }
  const collection = payload as IGraphCollection<T>;
  return Array.isArray(collection.value) ? collection.value : [];
};

const readSingle = <T,>(payload: unknown): T | undefined =>
  payload !== null && typeof payload === 'object' ? (payload as T) : undefined;

const toMessage = (error: unknown): string =>
  error instanceof Error ? error.message : 'Unable to load Microsoft Graph data.';

/**
 * Loads the Microsoft Graph data the showcase sections need.
 *
 * Every request is guarded by an abort flag so unmounting the web part (or
 * triggering a reload) can never write to a stale component instance.
 */
export const useShowcaseData = (): IShowcaseData => {
  const context = useSPFxContext();
  const [currentUser, setCurrentUser] = React.useState<User | undefined>(undefined);
  const [manager, setManager] = React.useState<User | undefined>(undefined);
  const [directReports, setDirectReports] = React.useState<User[]>([]);
  const [colleagues, setColleagues] = React.useState<User[]>([]);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<string | undefined>(undefined);
  const [reloadToken, setReloadToken] = React.useState<number>(0);

  const reload = React.useCallback((): void => {
    setReloadToken((token) => token + 1);
  }, []);

  React.useEffect(() => {
    if (!context) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setError(undefined);

    const load = async (): Promise<void> => {
      try {
        const client = await context.msGraphClientFactory.getClient('3');

        const [me, managerResult, reportsResult, colleaguesResult] = await Promise.all([
          client.api('/me').select(USER_SELECT).get() as Promise<unknown>,
          client
            .api('/me/manager')
            .select(USER_SELECT)
            .get()
            .catch(() => undefined) as Promise<unknown>,
          client
            .api('/me/directReports')
            .select(USER_SELECT)
            .top(25)
            .get() as Promise<unknown>,
          client
            .api('/users')
            .select(USER_SELECT)
            .top(12)
            .get() as Promise<unknown>,
        ]);

        if (cancelled) {
          return;
        }

        setCurrentUser(readSingle<User>(me));
        setManager(readSingle<User>(managerResult));
        setDirectReports(readCollection<User>(reportsResult));
        setColleagues(readCollection<User>(colleaguesResult));
      } catch (loadError: unknown) {
        if (!cancelled) {
          setError(toMessage(loadError));
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    load().catch((loadError: unknown) => {
      if (!cancelled) {
        setError(toMessage(loadError));
        setIsLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [context, reloadToken]);

  return { currentUser, manager, directReports, colleagues, isLoading, error, reload };
};
