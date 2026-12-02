import * as React from 'react';
import { Avatar, Spinner } from '@fluentui/react-components';
import { useListItemActivityStrings } from '../../hooks/useLocalizationStrings';
import { useLogging } from '../../hooks/useLogging';
import type { IActivityMessageProps } from './IActivityMessageProps';
import type { IActivity } from './IActivity';
import { useSharePointActivities } from './useSharePointActivities';
import { useListItemActivityMessageStyles } from './useListItemActivityMessageStyles';

/** Maps a Graph activity action key to its localized sentence fragment. */
const ACTION_KEYS = [
  'access',
  'comment',
  'create',
  'delete',
  'edit',
  'mention',
  'move',
  'rename',
  'restore',
  'share',
  'version',
] as const;

type ActionKey = (typeof ACTION_KEYS)[number];

const RELATIVE_UNITS: Array<[Intl.RelativeTimeFormatUnit, number]> = [
  ['year', 365 * 24 * 60 * 60],
  ['month', 30 * 24 * 60 * 60],
  ['week', 7 * 24 * 60 * 60],
  ['day', 24 * 60 * 60],
  ['hour', 60 * 60],
  ['minute', 60],
  ['second', 1],
];

/** Formats an ISO date as a localized relative time ("3 hours ago"). */
const formatRelativeTime = (value: string, locale?: string): string => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const deltaSeconds = (date.getTime() - Date.now()) / 1000;
  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

  for (const [unit, seconds] of RELATIVE_UNITS) {
    if (Math.abs(deltaSeconds) >= seconds || unit === 'second') {
      return formatter.format(Math.round(deltaSeconds / seconds), unit);
    }
  }

  return '';
};

/** Returns the first action key present on the activity, if any. */
const getActionKey = (activity: IActivity): ActionKey | undefined => {
  const action = activity.action as Record<string, unknown> | undefined;
  if (!action) return undefined;
  return ACTION_KEYS.find((key) => action[key] !== undefined);
};

export const ListItemActivityMessage: React.FC<IActivityMessageProps> = ({
  siteId,
  listId,
  itemId,
  currentUserEmail,
  strings,
  context,
}) => {
  const styles = useListItemActivityMessageStyles();
  const activityStrings = useListItemActivityStrings();
  const { getItemActivities } = useSharePointActivities(context);
  const { error: logError } = useLogging('ListItemActivityMessage');

  const [activities, setActivities] = React.useState<IActivity[]>([]);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [hasError, setHasError] = React.useState<boolean>(false);

  // Memoized so the fetch effect below is not re-triggered on every render.
  const actionMessages = React.useMemo<Record<ActionKey, string>>(
    () => ({
      access: strings?.access ?? activityStrings.accessed,
      comment: strings?.comment ?? activityStrings.commented,
      create: strings?.create ?? activityStrings.created,
      delete: strings?.delete ?? activityStrings.deleted,
      edit: strings?.edit ?? activityStrings.edited,
      mention: strings?.mention ?? activityStrings.mentioned,
      move: strings?.move ?? activityStrings.moved,
      rename: strings?.rename ?? activityStrings.renamed,
      restore: strings?.restore ?? activityStrings.restored,
      share: strings?.share ?? activityStrings.shared,
      version: strings?.version ?? activityStrings.versioned,
    }),
    [strings, activityStrings],
  );

  const isActorCurrentUser = React.useCallback(
    (activity: IActivity): boolean => {
      const email = activity.actor?.user?.email;
      return Boolean(email) && email.toLowerCase() === (currentUserEmail ?? '').toLowerCase();
    },
    [currentUserEmail],
  );

  React.useEffect(() => {
    if (!siteId || !listId || !itemId) {
      setActivities([]);
      setHasError(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setHasError(false);

    getItemActivities(siteId, listId, itemId)
      .then((result) => {
        if (cancelled) return;
        setActivities(result.activities);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        logError(
          'Failed to load list item activities',
          err instanceof Error ? err : undefined,
        );
        setActivities([]);
        setHasError(true);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [siteId, listId, itemId, getItemActivities, logError]);

  if (isLoading) {
    return (
      <div className={styles.root}>
        <div className={styles.state}>
          <Spinner size="tiny" />
        </div>
      </div>
    );
  }

  if (hasError || activities.length === 0) {
    return (
      <div className={styles.root}>
        <div className={styles.state}>
          {hasError ? 'Unable to load the activity feed.' : 'No activity yet.'}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.root}>
      <ul className={styles.list}>
        {activities.map((activity) => {
          const actionKey = getActionKey(activity);
          const displayName = activity.actor?.user?.displayName || activity.actor?.user?.email || '';
          const actorName = isActorCurrentUser(activity) ? activityStrings.you : displayName;
          const relativeTime = formatRelativeTime(activity.times?.recordedDateTime ?? '');

          return (
            <li key={activity.id} className={styles.item}>
              <Avatar
                className={styles.avatar}
                size={28}
                name={displayName}
                initials={displayName ? undefined : '?'}
              />
              <div className={styles.content}>
                <div className={styles.message}>
                  {actorName && <span className={styles.actor}>{actorName}</span>}
                  {actionKey && <span className={styles.action}>{actionMessages[actionKey]}</span>}
                </div>
                {relativeTime && <span className={styles.time}>{relativeTime}</span>}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

ListItemActivityMessage.displayName = 'ListItemActivityMessage';
