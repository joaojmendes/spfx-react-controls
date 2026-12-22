import type { IUserProfile } from '../../model/IUserData';

export interface IListViewProps {
  onUserSelect?: (user: IUserProfile) => void;
  searchQuery?: string;
  isSearchMode?: boolean;
  onSearchModeChange?: (isSearchMode: boolean) => void;
  onSearchStartedChange?: (isSearchStarted: boolean) => void;
}
