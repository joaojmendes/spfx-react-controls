// A file is required to be in the root of the /src directory by the TypeScript compiler
export {
  OrganizationChart,
} from './components/OrganizationChart/OrganizationChart';
export { PersonCard } from './components/PersonCard/PersonCard';
export type { IPersonCardProps } from './components/PersonCard/PersonCard';
export type { IAppGlobalState } from './models/IAppGlobalState';
export type { IAppGlobalContext } from './models/IAppGlobalContext';
// Seeds the chart host state (SPFx context + signed-in user id) before the
// migrated m365-widgets OrganizationChart mounts.
export { appGlobalStateAtom } from './atoms/appGlobalState';