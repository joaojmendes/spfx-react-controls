/**
 * Constants for UserCard component
 */

import { AvatarSize } from '@fluentui/react-components';

export const DELAY_TO_CHECK_PRESENCE = 60000; // Polling interval in milliseconds (60 seconds)

/**
 * Default avatar size when none is specified
 */
export const DEFAULT_AVATAR_SIZE = 32;

/**
 * Configuration mapping for avatar sizes to maximum lines displayed
 * Following responsive design best practices
 */
export const AVATAR_SIZE_LINE_CONFIG: Record<AvatarSize, number> = {
  16: 1,     // Extra small - only main line
  20: 1,     // Small - only main line  
  24: 1,     // Small - only main line
  28: 2,     // Medium small - name + job title
  32: 2,     // Medium - name + job title
  36: 3,     // Medium large - name + job title + department
  40: 3,     // Large - name + job title + department
  48: 4,     // Extra large - all lines
  56: 4,     // Extra extra large - all lines
  64: 4,     // Extra extra large - all lines
  72: 4,     // Extra extra large - all lines
  96: 4,     // Extra extra large - all lines
  120: 4,    // Extra extra large - all lines
  128: 4,    // Extra extra large - all lines
};