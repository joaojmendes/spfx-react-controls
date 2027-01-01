// SM2A security hardening: snapshot of the authorization scope a queued save
// or async callback was created under. New contract (no source counterpart):
// queued saves and post-write callbacks are skipped or rejected when the
// active scope (SPFx context identity or normalized editor groups) no longer
// matches this snapshot.
import type { BaseComponentContext } from '@microsoft/sp-component-base';

export interface ISiteMegaMenuAuthorizationScope {
  context: BaseComponentContext;
  editorsKey: string;
}