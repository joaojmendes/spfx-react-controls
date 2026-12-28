// SM2A generation-bound authorization (new contract, no source counterpart):
// unique identity record for one authorization generation. A fresh record is
// installed whenever the authorization scope changes (new SPFx context object,
// normalized editor groups or the active App Catalog URL — including a
// fallback-to-discovered catalog replacement) and a sentinel record retires
// the generation on unmount, so A -> B -> A transitions and catalog changes
// never re-validate obsolete work and retained callbacks can never acquire
// the current generation.
import type { BaseComponentContext } from '@microsoft/sp-component-base';

export interface ISiteMegaMenuAuthorizationGeneration {
  context: BaseComponentContext | null;
  editorsKey: string;
  catalogUrl: string;
}