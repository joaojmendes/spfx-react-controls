 
import { Theme } from "@fluentui/react-components"
import type { IAppGlobalContext } from '../../../OrganizationChart/models/IAppGlobalContext';

// original widgets read) as the replacement contract.
export interface ICompanyDirectoryProps {
  title: string;
  context: IAppGlobalContext;
  theme: Theme;
  containerHeight: number;

}
