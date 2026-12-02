import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface INewsTrendingFeedStyles {
  root: string;
  viewAllButton: string;
  divider: string;
  list: string;
  item: string;
  itemInteractive: string;
  itemSeparator: string;
  thumbnail: string;
  thumbnailImage: string;
  thumbnailPlaceholder: string;
  content: string;
  category: string;
}

export const useNewsTrendingFeedStyles = (imageSize: number, height?: number | string): INewsTrendingFeedStyles => ({
  root: css({
    background: tokens.colorNeutralBackground1,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusXLarge,
    boxShadow: tokens.shadow4,
    overflow: 'hidden',
  }),

  viewAllButton: css({
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    '&:hover': {
      background: tokens.colorBrandBackground,
      color: tokens.colorNeutralForegroundStaticInverted,
      borderColor: tokens.colorBrandBackground,
    },
  }),

  divider: css({
    marginLeft: tokens.spacingHorizontalL,
    marginRight: tokens.spacingHorizontalL,
  }),

  list: css({
    overflowY: height != null ? 'auto' : 'visible',
    ...(height != null && {
      height: typeof height === 'number' ? `${height}px` : height,
    }),
    '&::-webkit-scrollbar': {
      width: '6px',
    },
    '&::-webkit-scrollbar-track': {
      background: 'transparent',
    },
    '&::-webkit-scrollbar-thumb': {
      background: tokens.colorNeutralStroke1,
      borderRadius: tokens.borderRadiusCircular,
    },
    '&::-webkit-scrollbar-thumb:hover': {
      background: tokens.colorNeutralStroke1Pressed,
    },
    scrollbarWidth: 'thin',
    scrollbarColor: `${tokens.colorNeutralStroke1} transparent`,
  }),

  item: css({
    transition: 'background 0.12s ease',
  }),

  itemInteractive: css({
    cursor: 'pointer',
    '&:hover': {
      background: tokens.colorNeutralBackground2,
    },
    '&:focus-visible': {
      outline: `2px solid ${tokens.colorBrandStroke1}`,
      outlineOffset: '-2px',
    },
  }),

  itemSeparator: css({
    height: '1px',
    background: tokens.colorNeutralStroke3,
    marginLeft: `calc(${tokens.spacingHorizontalL} + ${imageSize}px + ${tokens.spacingHorizontalM})`,
    marginRight: tokens.spacingHorizontalL,
  }),

  thumbnail: css({
    flexShrink: 0,
    width: `${imageSize}px`,
    height: `${imageSize}px`,
    borderRadius: tokens.borderRadiusMedium,
    overflow: 'hidden',
    background: tokens.colorNeutralBackground3,
  }),

  thumbnailImage: css({
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  }),

  thumbnailPlaceholder: css({
    width: '100%',
    height: '100%',
    background: `linear-gradient(135deg, ${tokens.colorNeutralBackground3} 0%, ${tokens.colorNeutralBackground4} 100%)`,
  }),

  content: css({
    flex: 1,
    minWidth: 0,
  }),

  category: css({
    color: tokens.colorNeutralForeground3,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  }),
});
