import * as React from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';
import type { CallToActionGroupAlignment } from './ICallToActionGroupProps';
import type {
  CallToActionAppearance,
  CallToActionSize,
} from './ICallToActionItem';

export interface IUseCallToActionGroupStylesResult {
  group: (narrow: boolean, fullWidthWhenNarrow: boolean | undefined) => string;
  action: (narrow: boolean, fullWidthWhenNarrow: boolean | undefined) => string;
  /** Semantic-anchor classes that present navigation as a Fluent button. */
  buttonAnchor: (
    appearance: CallToActionAppearance,
    size: CallToActionSize,
  ) => string;
  /** Non-interactive placeholder shown for navigating items in edit mode. */
  inertAction: string;
  editorForm: string;
  editorActions: string;
  editorList: string;
  editorRow: string;
  /** Editable row while it is being dragged. */
  editorRowDragging: string;
  editorLabel: string;
  icon: string;
  editorHint: string;
}

const JUSTIFICATIONS: Record<CallToActionGroupAlignment, string> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
};

/**
 * Emotion styles for CallToActionGroup. All spacing, radii and colors come
 * from the Fluent UI v9 `tokens` object — never direct Fluent CSS variables.
 */
export const useCallToActionGroupStyles = (
  alignment: CallToActionGroupAlignment = 'start',
): IUseCallToActionGroupStylesResult =>
  React.useMemo(() => {
    const group = (narrow: boolean, fullWidthWhenNarrow: boolean | undefined) =>
      css({
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: JUSTIFICATIONS[alignment],
        gap: tokens.spacingVerticalS,
        columnGap: tokens.spacingHorizontalS,
        width: '100%',
        maxWidth: '100%',
        ...(narrow && fullWidthWhenNarrow
          ? { flexDirection: 'column' as const, alignItems: 'stretch' as const }
          : {}),
      });

    const action = (narrow: boolean, fullWidthWhenNarrow: boolean | undefined) =>
      css({
        maxWidth: '100%',
        minWidth: 0,
        ...(narrow && fullWidthWhenNarrow ? { width: '100%' } : {}),
        // Labels wrap instead of forcing horizontal overflow.
        whiteSpace: 'normal',
        textAlign: narrow && fullWidthWhenNarrow ? ('center' as const) : undefined,
      });

    /**
     * Presents a navigation anchor with the Fluent button look. Colors,
     * radii and spacing come exclusively from the Fluent `tokens` object
     * (never CSS variables directly), including the hover/pressed states.
     */
    const BUTTON_APPEARANCES: Record<
      CallToActionAppearance,
      { background: string; hover: string; pressed: string; foreground: string; border?: string }
    > = {
      primary: {
        background: tokens.colorBrandBackground,
        hover: tokens.colorBrandBackgroundHover,
        pressed: tokens.colorBrandBackgroundPressed,
        foreground: tokens.colorNeutralForegroundOnBrand,
      },
      secondary: {
        background: tokens.colorNeutralBackground1,
        hover: tokens.colorNeutralBackground2,
        pressed: tokens.colorNeutralBackground3,
        foreground: tokens.colorNeutralForeground1,
        border: tokens.colorTransparentStroke,
      },
      outline: {
        background: 'transparent',
        hover: tokens.colorNeutralBackground2,
        pressed: tokens.colorNeutralBackground3,
        foreground: tokens.colorNeutralForeground1,
        border: tokens.colorNeutralStroke2,
      },
      subtle: {
        background: 'transparent',
        hover: tokens.colorNeutralBackground2,
        pressed: tokens.colorNeutralBackground3,
        foreground: tokens.colorNeutralForeground1,
      },
      transparent: {
        background: 'transparent',
        hover: tokens.colorNeutralBackground2,
        pressed: tokens.colorNeutralBackground3,
        foreground: tokens.colorNeutralForeground1,
      },
    };

    const BUTTON_HEIGHTS: Record<CallToActionSize, string> = {
      small: '24px',
      medium: '32px',
      large: '40px',
    };

    const BUTTON_FONT_SIZES: Record<CallToActionSize, string> = {
      small: tokens.fontSizeBase200,
      medium: tokens.fontSizeBase300,
      large: tokens.fontSizeBase400,
    };

    const buttonAnchor = (
      appearance: CallToActionAppearance,
      size: CallToActionSize,
    ): string => {
      const palette =
        BUTTON_APPEARANCES[appearance] ?? BUTTON_APPEARANCES.primary;
      return css({
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: tokens.spacingHorizontalXS,
        maxWidth: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        height: BUTTON_HEIGHTS[size] ?? BUTTON_HEIGHTS.medium,
        padding: `0 ${tokens.spacingHorizontalM}`,
        borderRadius: tokens.borderRadiusMedium,
        border: palette.border
          ? `1px solid ${palette.border}`
          : '1px solid transparent',
        backgroundColor: palette.background,
        color: palette.foreground,
        fontSize: BUTTON_FONT_SIZES[size] ?? BUTTON_FONT_SIZES.medium,
        fontFamily: 'inherit',
        fontWeight: tokens.fontWeightMedium,
        lineHeight: 1,
        textDecoration: 'none',
        cursor: 'pointer',
        whiteSpace: 'normal',
        textAlign: 'center' as const,
        '&:hover': {
          backgroundColor: palette.hover,
          textDecoration: 'none',
        },
        '&:active': {
          backgroundColor: palette.pressed,
        },
        '&:focus-visible': {
          outline: `2px solid ${tokens.colorStrokeFocus2}`,
          outlineOffset: '2px',
        },
      });
    };

    const editorForm = css({
      display: 'flex',
      flexDirection: 'column',
      gap: tokens.spacingVerticalS,
      width: '100%',
      padding: tokens.spacingHorizontalM,
      marginTop: tokens.spacingVerticalS,
      borderRadius: tokens.borderRadiusMedium,
      backgroundColor: tokens.colorNeutralBackground3,
      border: `1px solid ${tokens.colorNeutralStroke2}`,
      boxSizing: 'border-box',
    });

    const editorActions = css({
      display: 'flex',
      justifyContent: 'flex-end',
      gap: tokens.spacingHorizontalS,
    });

    const editorHint = css({
      fontSize: tokens.fontSizeBase200,
      color: tokens.colorNeutralForeground3,
    });

    const editorList = css({
      display: 'flex',
      flexDirection: 'column',
      gap: tokens.spacingVerticalXS,
      marginTop: tokens.spacingVerticalS,
      width: '100%',
    });

    const editorRowBase = () => ({
      display: 'flex' as const,
      alignItems: 'center' as const,
      gap: tokens.spacingHorizontalXS,
      maxWidth: '100%',
    });

    const editorRow = css(editorRowBase());

    const editorRowDragging = css({
      ...editorRowBase(),
      opacity: 0.6,
      borderRadius: tokens.borderRadiusMedium,
      backgroundColor: tokens.colorNeutralBackground2,
    });

    const editorLabel = css({
      flex: 1,
      minWidth: 0,
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      fontSize: tokens.fontSizeBase200,
      color: tokens.colorNeutralForeground2,
    });

    const icon = css({
      fontSize: tokens.fontSizeBase400,
      width: tokens.fontSizeBase400,
      height: tokens.fontSizeBase400,
      marginRight: tokens.spacingHorizontalXS,
      flexShrink: 0,
    });

    const inertAction = css({
      display: 'inline-flex',
      alignItems: 'center',
      gap: tokens.spacingHorizontalXS,
      maxWidth: '100%',
      minWidth: 0,
      cursor: 'default',
      whiteSpace: 'normal',
      textAlign: 'center' as const,
    });

    return {
      group,
      action,
      buttonAnchor,
      inertAction,
      editorForm,
      editorActions,
      editorList,
      editorRow,
      editorRowDragging,
      editorLabel,
      editorHint,
      icon,
    };
  }, [alignment]);