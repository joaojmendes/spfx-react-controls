import { Theme } from '@fluentui/react-components';
import * as React from 'react';
import { BaseComponentContext } from "@microsoft/sp-component-base";
import { ContentType, IContentDetectionResult } from '../../utils';
import { AdaptiveCardHostThemeType } from '../adaptiveCardHost';


export interface IContentRendererProps {
  /**
   * Content to render (can be string or object)
   */
  content: string | object | React.ReactNode;

  /**
   * Optional: Force a specific content type instead of auto-detection
   */
  forceType?: ContentType;

  /**
   * Optional: Callback when content type is detected
   */
  onTypeDetected?: (result: IContentDetectionResult) => void;

  /**
   * Optional: Application context for Adaptive Cards
   */
  context?: BaseComponentContext;

  /**
   * Optional: Theme for Adaptive Cards
   */
  theme?: AdaptiveCardHostThemeType;

  /**
   * Optional: Fluent UI Theme object to pass to Adaptive Card Host
   */
  fluentTheme?: Theme;

  /**
   * Optional: Callback for Adaptive Card actions
   */
  onAdaptiveCardAction?: (action: any) => void;

  /**
   * Optional: Additional CSS class
   */
  className?: string;

  /**
   * Optional: Enable debug mode to show detected type
   */
  debug?: boolean;
}
