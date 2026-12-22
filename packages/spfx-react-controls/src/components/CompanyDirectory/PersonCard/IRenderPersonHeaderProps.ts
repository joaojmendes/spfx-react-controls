import type { IManager, IOrganizationNode } from '../model/IUserData';

export interface IRenderPersonHeaderProps {
  person: IOrganizationNode | IManager;
  avatarSize?: number;
  isManager?: boolean;
  totalDirectReports?: number;
  isCurrentUser?: boolean;
}
