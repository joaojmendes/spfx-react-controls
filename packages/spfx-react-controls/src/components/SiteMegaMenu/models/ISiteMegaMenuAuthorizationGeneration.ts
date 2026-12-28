// SM2A generation-bound authorization (new contract, no source counterpart):
// unique identity record for one authorization generation. A fresh record is
// installed whenever the authorization scope changes (new SPFx context object
// or normalized editor groups) and a sentinel record retires the generation on
// unmount, so A -> B -> A transitions never re-validate scope-A work and
// retained callbacks can never acquire the current generation.
import type { BaseComponentContext } from '@microsoft/sp-component-base';

export interface ISiteMegaMenuAuthorizationGeneration {
  context: BaseComponentContext | null;
  editorsKey: string;
}