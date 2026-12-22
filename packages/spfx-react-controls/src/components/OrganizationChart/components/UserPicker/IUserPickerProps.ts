import type { BaseComponentContext } from '@microsoft/sp-component-base';
import type { IUserProfile } from '../../models/IUserData';

export interface IUserPickerProps {
  context: BaseComponentContext;
  selectedUsers?: IUserProfile[];
  onSelectionChange?: (selectedUsers: IUserProfile[]) => void;
  placeholder?: string;
  disabled?: boolean;
  maxSelectedOptions?: number;
  width?: string | number;
  className?: string;
}
