import { BaseComponentContext } from "@microsoft/sp-component-base";
import { Theme } from '@fluentui/react-components';

export interface GraphUser {
  id: string;
  displayName: string;
  mail?: string;
  userPrincipalName?: string;
  givenName?: string;
  surname?: string;
  avatar?: string;
}

export interface MensionsProps {
  /**
   * Application context for Graph API calls
   * SPFx context override. Defaults to SPFxControlsProvider.
   */
  context?: BaseComponentContext;
  
  /**
   * Current input value to analyze for mentions
   */
  inputValue: string;
  
  /**
   * Reference to the parent input element for positioning
   */
  parentRef: React.RefObject<HTMLElement>;
  
  /**
   * Characters that trigger mention suggestions (e.g., ['@', '#'])
   */
  mentionChars: string[];
  
  /**
   * Callback when a user is selected from suggestions
   */
  onUserSelect: (user: GraphUser, mentionChar: string) => void;
  
  /**
   * Fluent UI theme
   */
  theme?: Theme;
  
  /**
   * Optional custom header text for suggestions popup
   */
  suggestionsHeader?: string;
  
  /**
   * Maximum number of suggestions to show
   */
  maxSuggestions?: number;
  
  /**
   * Custom filter function for users
   */
  userFilter?: (user: GraphUser, query: string) => boolean;
}
