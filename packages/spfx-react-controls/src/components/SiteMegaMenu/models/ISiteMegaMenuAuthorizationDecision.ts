// SM2A generation-bound authorization (new contract, no source counterpart):
// an explicit authorization decision bound to the generation, context and
// active App Catalog it was made under. The effective canManageMenu is only
// true while a decision matching the CURRENT generation and catalog exists
// with canManageMenu = true, so previous-generation authorization can never
// be exposed during a transition.
import type { ISiteMegaMenuAuthorizationGeneration } from './ISiteMegaMenuAuthorizationGeneration';

export interface ISiteMegaMenuAuthorizationDecision {
  generation: ISiteMegaMenuAuthorizationGeneration;
  catalogUrl: string;
  canManageMenu: boolean;
}