import type { IManager, IOrganizationNode } from '../../models/IUserData';

export interface IPersonCardProps {
  person: IOrganizationNode | IManager;
  isCurrentUser?: boolean;
  isManager?: boolean;
  showDetails?: boolean;
  totalDirectReports?: number;
  isSelectedUser?: boolean;
}
