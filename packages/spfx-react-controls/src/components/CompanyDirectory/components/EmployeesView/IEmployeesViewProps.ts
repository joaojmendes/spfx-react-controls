import type { IUserProfile } from '../../model/IUserData';

export interface IEmployeesViewProps {
  onUserSelect?: (user: IUserProfile) => void;
}
