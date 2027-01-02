/* eslint-disable no-void */
import * as React from 'react';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IGraphClient } from '../models/IGraphClient';
import type { IGraphOrganizationsResponse } from '../models/IGraphOrganizationsResponse';

/**
 * Reads the organization name from Microsoft Graph (User.Read) the first time
 * the account popup opens. The name is optional, so a failed request leaves it
 * undefined.
 */
export const useSiteMegaMenuOrganizationName = (
  context: BaseComponentContext,
  isOpen: boolean,
): string | undefined => {
  const [organizationName, setOrganizationName] = React.useState<string>();

  React.useEffect(() => {
    if (!isOpen || organizationName) return undefined;

    let isActive = true;
    const load = async (): Promise<void> => {
      try {
        const client = (await context.msGraphClientFactory.getClient('3')) as IGraphClient;
        const response = (await client
          .api('/organization')
          .select('displayName')
          .get()) as IGraphOrganizationsResponse;
        if (isActive) setOrganizationName(response.value?.[0]?.displayName);
      } catch (error) {
        console.warn('SiteMegaMenu: the organization name is not available.', error);
      }
    };
    void load();

    return () => {
      isActive = false;
    };
  }, [context, isOpen, organizationName]);

  return organizationName;
};
