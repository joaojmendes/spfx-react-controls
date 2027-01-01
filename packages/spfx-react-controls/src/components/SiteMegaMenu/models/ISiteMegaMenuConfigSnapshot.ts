// SM2A generation-bound authorization (new contract, no source counterpart):
// configuration state bound to the generation and App Catalog it was loaded
// or saved under. The exposed configuration is only non-undefined while the
// snapshot matches the CURRENT generation and catalog, so previous-generation
// configuration can never be exposed during a transition.
import type { IWorkspaceMenuConfig } from './IWorkspaceMenuConfig';
import type { ISiteMegaMenuAuthorizationGeneration } from './ISiteMegaMenuAuthorizationGeneration';

export interface ISiteMegaMenuConfigSnapshot {
  generation: ISiteMegaMenuAuthorizationGeneration;
  catalogUrl: string;
  config: IWorkspaceMenuConfig | undefined;
}