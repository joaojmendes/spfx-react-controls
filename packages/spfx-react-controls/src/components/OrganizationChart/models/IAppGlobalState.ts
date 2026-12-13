import {
  IManager,
  IOrganizationNode,
  IUserData,
  IUserProfile,
} from './IUserData';

import { Theme } from '@fluentui/react-components';
import type { BaseComponentContext } from '@microsoft/sp-component-base';

export interface IAppGlobalState {
  theme?: Theme;
  context: BaseComponentContext;
  title: string;
  aadUserId: string;
  userDisplayName: string;
  startUser: string;
  containerWidth: number;
  isLoading?: boolean;
  error?: string;
  userData?: IUserData;
  organizationTree?: IOrganizationNode;
  searchResults?: IUserProfile[];
  isSearching?: boolean;
  selectedUser?: IOrganizationNode | IManager;
  containerHeight?: number;
}
