import * as React from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';
import type { CallToActionGroupAlignment } from './ICallToActionGroupProps';

export interface IUseCallToActionGroupStylesResult {
  group: (narrow: boolean, fullWidthWhenNarrow: boolean | undefined) => string;
  action: (narrow: boolean, fullWidthWhenNarrow: boolean | undefined) => string;
  editorForm: string;
  editorActions: string;
  editorList: string;
  editorRow: string;
  editorLabel: string;
  icon: string;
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

    const editorList = css({
      display: 'flex',
      flexDirection: 'column',
      gap: tokens.spacingVerticalXS,
      marginTop: tokens.spacingVerticalS,
      width: '100%',
    });

    const editorRow = css({
      display: 'flex',
      alignItems: 'center',
      gap: tokens.spacingHorizontalXS,
      maxWidth: '100%',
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

    return { group, action, editorForm, editorActions, editorList, editorRow, editorLabel, icon };
  }, [alignment]);