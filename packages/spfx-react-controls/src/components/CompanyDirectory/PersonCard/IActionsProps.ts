import type { IManager, IOrganizationNode, IUserProfile } from '../model/IUserData';

export interface IActionsProps {
  onActionClick?: (action: string) => void;
  person?: IOrganizationNode | IManager | IUserProfile;
}
