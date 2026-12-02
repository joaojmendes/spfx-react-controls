import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface IListItemActivityMessageClassNames {
  root: string;
  list: string;
  item: string;
  avatar: string;
  content: string;
  message: string;
  actor: string;
  action: string;
  time: string;
  state: string;
}

export const useListItemActivityMessageStyles = (): IListItemActivityMessageClassNames =>
  useMemo(
    () => ({
      root: css({
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        minWidth: 0,
        fontFamily: tokens.fontFamilyBase,
        fontSize: tokens.fontSizeBase300,
        color: tokens.colorNeutralForeground1,
      }),
      list: css({
        display: 'flex',
        flexDirection: 'column',
        gap: tokens.spacingVerticalS,
        margin: 0,
        padding: 0,
        listStyleType: 'none',
      }),
      item: css({
        display: 'flex',
        alignItems: 'flex-start',
        gap: tokens.spacingHorizontalS,
        padding: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalXS}`,
        borderRadius: tokens.borderRadiusMedium,
        transitionProperty: 'background-color',
        transitionDuration: tokens.durationFaster,
        ':hover': {
          backgroundColor: tokens.colorNeutralBackground1Hover,
        },
      }),
      avatar: css({
        flexShrink: 0,
      }),
      content: css({
        display: 'flex',
        flexDirection: 'column',
        minWidth: 0,
        gap: tokens.spacingVerticalXXS,
      }),
      message: css({
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'baseline',
        gap: tokens.spacingHorizontalXS,
        lineHeight: tokens.lineHeightBase300,
        overflowWrap: 'anywhere',
      }),
      actor: css({
        fontWeight: tokens.fontWeightSemibold,
        color: tokens.colorNeutralForeground1,
      }),
      action: css({
        color: tokens.colorNeutralForeground2,
      }),
      time: css({
        fontSize: tokens.fontSizeBase200,
        color: tokens.colorNeutralForeground3,
      }),
      state: css({
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: tokens.spacingVerticalL,
        color: tokens.colorNeutralForeground3,
      }),
    }),
    [],
  );
