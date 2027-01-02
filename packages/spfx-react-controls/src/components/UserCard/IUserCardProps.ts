import { AvatarSize } from '@fluentui/react-components';
import { BaseComponentContext } from "@microsoft/sp-component-base";
import { User } from '@microsoft/microsoft-graph-types';

export interface IUserCardProps {
  /**
   * User ID to fetch from Microsoft Graph
   * If not provided, will try to use current user
   */
  userId?: string;
  
  /**
   * Optional: Provide user data directly to avoid Graph API calls
   * Useful for scenarios where you already have the user data
   */
  user?: Partial<User> & { userPhoto?: string };
  
  /** SPFx context override. Defaults to the context from SPFxControlsProvider. */
  context?: BaseComponentContext;
  
  avatarSize?: AvatarSize;
  showHoverCard?: boolean;
  className?: string;
  textPosition?: 'after' | 'before' | 'below';
  
  secondaryText?: {
    showSecondaryText?: boolean;
    text?: string;
  };
  
  tertiaryText?: {
    showTertiaryText?: boolean;
    text?: string;
  };
  
  quaternaryText?: {
    showQuaternaryText?: boolean;
    text?: string;
  };
  
  /**
   * Whether to show only the avatar without any text
   * @default false
   */
  avatarOnly?: boolean;

  /**
   * Whether the avatar shows the presence badge. Turn it off when the supplied
   * `user` has no presence, which would otherwise be shown as offline.
   * @default true
   */
  showPresence?: boolean;
  // Optional initials to display in the avatar if photo is not available
  initials?: string;  
}
