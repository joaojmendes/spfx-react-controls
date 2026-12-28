// SM2A security hardening: cache entry for the lazily created Graph client.
// New contract (no source counterpart): the source cached the client promise
// in a bare ref that survived SPFx context transitions; the entry records the
// context identity and user/tenant identity so the cached client is only
// reused while all of them are unchanged.
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { MSGraphClientV3 } from '@microsoft/sp-http';

export interface IGraphClientCacheEntry {
  context: BaseComponentContext;
  loginName: string;
  tenantId: string;
  promise: Promise<MSGraphClientV3>;
}