import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface INewsFeedStyles {
  listRoot: string;
  masonryRoot: string;
  masonryItem: string;
  filmstripRoot: string;
  filmstripItem: string;
  marqueeRoot: string;
  marqueeItem: string;
  marqueeItemHorizontal: string;
  carouselSlide: string;
  divider: string;
  scrollableRoot: string;
}

export const useNewsFeedStyles = (containerWidth: number): INewsFeedStyles => {
  const isMobile = containerWidth > 0 && containerWidth < 576;
  const isTablet = containerWidth > 0 && containerWidth < 768;
  const isWide = containerWidth >= 1400;
  const isUltraWide = containerWidth >= 1920;

  const listRoot = css({
    display: 'flex',
    flexDirection: 'column',
    gap: 0,
    width: '100%',
    borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    borderRight: `1px solid ${tokens.colorNeutralStroke2}`,
    borderLeft: `1px solid ${tokens.colorNeutralStroke2}`,
     
  });

  const filmstripRoot = css({
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: tokens.spacingHorizontalM,
    overflowX: 'auto',
    width: '100%',
    paddingBottom: tokens.spacingVerticalS,
    scrollSnapType: 'x mandatory',
    '&::-webkit-scrollbar': {
      height: '4px',
    },
    '&::-webkit-scrollbar-track': {
      background: 'transparent',
      borderRadius: '2px',
    },
    '&::-webkit-scrollbar-thumb': {
      background: tokens.colorNeutralStroke1,
      borderRadius: '2px',
    },
  });

  const filmstripItem = css({
    flex: '0 0 auto',
    scrollSnapAlign: 'start',
    width: isMobile ? '85vw' : '280px',
    display: 'flex',
    flexDirection: 'column',
  });

  const marqueeRoot = css({
    width: '100%',
    overflow: 'hidden',
  });

  const marqueeItem = css({
    width: '100%',
    paddingBottom: tokens.spacingVerticalS,
  });

  const marqueeItemHorizontal = css({
    flex: '0 0 auto',
    width: isMobile ? '85vw' : '280px',
    paddingRight: tokens.spacingHorizontalM,
    display: 'flex',
    flexDirection: 'column',
  });

  const carouselSlide = css({
    flex: '0 0 auto',
    width: isMobile ? '85vw' : isTablet ? '45%' : '30%',
    marginRight: tokens.spacingHorizontalM,
  });

  const divider = css({
    width: '100%',
    height: '1px',
    background: tokens.colorNeutralStroke2,
  });
  const columnCount = isMobile ? 1 : isTablet ? 2 : isUltraWide ? 5 : isWide ? 4 : 3;

  const masonryRoot = css({
    columnCount,
    columnGap: tokens.spacingHorizontalM,
    width: '100%',
  });

  const masonryItem = css({
    breakInside: 'avoid',
    pageBreakInside: 'avoid',
    marginBottom: tokens.spacingVerticalM,
    display: 'inline-block', // required so the element breaks correctly across columns
    width: '100%',
  });

  const scrollableRoot = css({
    overflowY: 'auto',
   paddingRight: tokens.spacingVerticalXS,
   overflowX: 'hidden',
  
    scrollbarWidth: 'thin',
    scrollbarColor: `${tokens.colorBrandBackground} transparent`,
    '& > *': { flexShrink: 0 },
    '&::-webkit-scrollbar': {
      width: '4px',
    },
    '&::-webkit-scrollbar-track': {
      background: 'transparent',
      borderRadius: '2px',
    },
    '&::-webkit-scrollbar-thumb': {
      background: tokens.colorBrandBackground,
      borderRadius: '2px',
    },
    '&::-webkit-scrollbar-thumb:hover': {
      background: tokens.colorBrandBackgroundHover,
    },
  });

  return {
    listRoot,
    filmstripRoot,
    filmstripItem,
    marqueeRoot,
    marqueeItem,
    marqueeItemHorizontal,
    carouselSlide,
    divider,
    scrollableRoot,
    masonryRoot,
    masonryItem,
  };
};
