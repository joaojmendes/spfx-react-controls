import { AvatarSize } from '@fluentui/react-components';
import { BaseComponentContext } from "@microsoft/sp-component-base";
import { User } from '@microsoft/microsoft-graph-types';

export interface IStackedUsersProps {
  /**
   * Array of users to display
   */
  users: User[];
  /**
   * Maximum number of users to display before showing overflow
   * @default 5
   */
  maxVisible?: number;
  /**
   * Avatar size for the user cards
   * @default 32
   */
  avatarSize?: AvatarSize;
  /**
   * Whether to show hover cards on avatars
   * @default true
   */
  showHoverCard?: boolean;
  /**
   * SPFx context override. Defaults to SPFxControlsProvider.
   */
  context?: BaseComponentContext;
  /**
   * Additional CSS class name
   */
  className?: string;
  /**
   * Layout style - stack for overlapping avatars, spread for spaced out
   * @default "stack"
   */
  layout?: "stack" | "spread";
  /**
   * Text to show in overflow button
   * @default "+{count} more"
   */
  overflowText?: string;
}
