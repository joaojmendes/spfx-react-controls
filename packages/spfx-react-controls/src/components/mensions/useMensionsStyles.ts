import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface IUseMensionsStyles {
  /** Scrollable listbox that hosts the suggestion options. */
  listContainer: string;
  /** Header shown above the suggestion list. */
  suggestionsHeader: string;
  /** Neutral message used for the empty and error states. */
  noResults: string;
  /** Wrapper for the loading indicator. */
  loading: string;
  /** Wrapper for the error state, including the retry button. */
  error: string;
  /** A single suggestion option. */
  option: string;
  /** Option highlighted by keyboard navigation. */
  optionActive: string;
  /** Option that is currently selected. */
  optionSelected: string;
}

/**
 * Emotion styles for the mentions popup.
 *
 * The result is memoized so the class-name identities stay stable across
 * renders; unstable identities previously forced React to remount the whole
 * suggestion list on every keystroke.
 */
export const useMensionsStyles = (): IUseMensionsStyles =>
  useMemo(
    () => ({
      listContainer: css({
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: tokens.spacingVerticalXXS,
        maxHeight: '320px',
        overflowY: 'auto',
        overflowX: 'hidden',
        padding: tokens.spacingVerticalS,
        minWidth: '280px',
        '::-webkit-scrollbar': { width: '5px', height: '5px' },
        '::-webkit-scrollbar-track': {
          background: tokens.colorNeutralBackground4,
          borderRadius: '10px',
        },
        '::-webkit-scrollbar-thumb': {
          background: tokens.colorBrandStroke2Hover,
          borderRadius: '10px',
        },
        '::-webkit-scrollbar-thumb:hover': {
          background: tokens.colorNeutralStroke2,
        },
      }),
      suggestionsHeader: css({
        color: tokens.colorBrandBackground,
        padding: tokens.spacingVerticalXS,
      }),
      noResults: css({
        padding: tokens.spacingVerticalS,
        textAlign: 'center',
        color: tokens.colorNeutralForeground3,
      }),
      loading: css({
        display: 'flex',
        justifyContent: 'center',
        padding: tokens.spacingVerticalM,
      }),
      error: css({
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: tokens.spacingVerticalS,
        padding: tokens.spacingVerticalM,
        color: tokens.colorPaletteRedForeground1,
        textAlign: 'center',
      }),
      option: css({
        cursor: 'pointer',
        outlineStyle: 'none',
        border: `${tokens.strokeWidthThin} solid transparent`,
        ':focus-visible': {
          border: `${tokens.strokeWidthThin} solid ${tokens.colorStrokeFocus2}`,
        },
      }),
      optionActive: css({
        background: tokens.colorNeutralBackground1Hover,
        border: `${tokens.strokeWidthThin} solid ${tokens.colorStrokeFocus2}`,
      }),
      optionSelected: css({
        background: tokens.colorBrandBackground2,
      }),
    }),
    [],
  );
