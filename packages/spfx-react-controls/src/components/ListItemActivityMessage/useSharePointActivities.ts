import { useCallback } from 'react';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { useSPFxContext } from '../../spfx/useSPFxContext';
import { IActivity } from './IActivity';
import { useLogging } from '../../hooks/useLogging';

interface IOrganizedActivities {
  activities: IActivity[];
}

/** Graph endpoint that returns the activity feed of a list item. */
const activitiesPath = (siteId: string, listId: string, itemId: string): string =>
  `/sites/${siteId}/lists/${listId}/items/${itemId}/activities`;

/**
 * Legacy function endpoint. Kept as a fallback because some tenants only expose
 * the activity feed through `getActivitiesByInterval`.
 */
const activitiesByIntervalPath = (siteId: string, listId: string, itemId: string): string =>
  `/sites/${siteId}/lists/${listId}/items/${itemId}/getActivitiesByInterval(startDateTime='',endDateTime='',interval='')`;

const toActivities = (value: unknown): IActivity[] => {
  if (!Array.isArray(value)) return [];

  return value
    .map((item: Record<string, unknown>) => ({
      id: (item.id as string) ?? '',
      action: (item.action as IActivity['action']) ?? {},
      actor: (item.actor as IActivity['actor']) ?? { user: undefined as never },
      times: (item.times as IActivity['times']) ?? { recordedDateTime: '' },
    }))
    .sort((a, b) => (b.times?.recordedDateTime ?? '').localeCompare(a.times?.recordedDateTime ?? ''));
};

/**
 * Hook for SharePoint list item activities
 * This is a SharePoint-specific hook that requires SharePoint Graph API access
 *
 * Requires the SPFx Microsoft Graph client.
 */
export const useSharePointActivities = (providedContext?: BaseComponentContext) => {
  const contextFromProvider = useSPFxContext();
  const context = providedContext || contextFromProvider;
  const { warn, error: logError } = useLogging();

  const getItemActivities = useCallback(
    async (siteId: string, listId: string, itemId: string): Promise<IOrganizedActivities> => {
      if (!context) {
        warn('SPFx context not available for SharePoint activities');
        return { activities: [] };
      }

      const client = await context.msGraphClientFactory.getClient('3');

      try {
        // https://learn.microsoft.com/en-us/graph/api/listitem-getactivitiesbyinterval
        const response = await client.api(activitiesPath(siteId, listId, itemId)).get();
        return { activities: toActivities(response?.value) };
      } catch (error) {
        const status =
          (error as { statusCode?: number }).statusCode ?? (error as { status?: number }).status;

        // The `activities` navigation property is not available on every
        // tenant/cloud — fall back to the legacy function endpoint.
        if (status === 404 || status === 400) {
          try {
            const fallback = await client
              .api(activitiesByIntervalPath(siteId, listId, itemId))
              .get();
            return { activities: toActivities(fallback?.value) };
          } catch (fallbackError) {
            logError(
              'Error fetching SharePoint activities:',
              fallbackError instanceof Error ? fallbackError : undefined,
            );
            throw fallbackError;
          }
        }

        logError('Error fetching SharePoint activities:', error instanceof Error ? error : undefined);
        // Re-throw to allow caller to handle throttling
        throw error;
      }
    },
    [context, warn, logError],
  );

  return {
    getItemActivities,
  };
};
