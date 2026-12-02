import { useMemo } from 'react';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

const brandScrollbarStyles = {
  scrollbarWidth: 'thin' as const,
  scrollbarColor: `${tokens.colorBrandBackground} ${tokens.colorNeutralBackground2}`,
  '&::-webkit-scrollbar-track': {
    backgroundColor: tokens.colorNeutralBackground2,
  },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: tokens.colorBrandBackground,
    borderRadius: tokens.borderRadiusCircular,
  },
  '&::-webkit-scrollbar-thumb:hover': {
    backgroundColor: tokens.colorBrandBackgroundHover,
  },
};

export const usePdfViewerStyles = () =>
  useMemo(
    () => ({
      root: css({
        width: '100%',
        maxWidth: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        overflow: 'hidden',
        border: tokens.strokeWidthThin + ' solid ' + tokens.colorNeutralStroke2,
        borderRadius: tokens.borderRadiusMedium,
        backgroundColor: tokens.colorNeutralBackground1,
        color: tokens.colorNeutralForeground1,
      }),
      toolbar: css({
        boxSizing: 'border-box',
        width: '100%',
        minHeight: '3rem',
        padding: tokens.spacingVerticalXS + ' ' + tokens.spacingHorizontalS,
        borderBottom: tokens.strokeWidthThin + ' solid ' + tokens.colorNeutralStroke2,
        backgroundColor: tokens.colorNeutralBackground2,
        overflowX: 'auto',
        ...brandScrollbarStyles,
      }),
      toolbarGroup: css({
        flexShrink: 0,
      }),
      pageInput: css({
        width: '4.5rem',
      }),
      pageCount: css({
        whiteSpace: 'nowrap',
      }),
      zoomSelect: css({
        minWidth: '5.5rem',
      }),
      progress: css({
        margin: '0 ' + tokens.spacingHorizontalM,
      }),
      document: css({
        boxSizing: 'border-box',
        display: 'flex',
        flex: 1,
        minHeight: 0,
        minWidth: 0,
        maxWidth: '100%',
        width: '100%',
        backgroundColor: tokens.colorNeutralBackground3,
      }),
      content: css({
        boxSizing: 'border-box',
        minWidth: 0,
        minHeight: '32rem',
        height: 'min(75vh, 60rem)',
        maxHeight: '75vh',
      }),
      sidebar: css({
        flex: '0 0 15rem',
        minWidth: 0,
        overflowY: 'auto',
        ...brandScrollbarStyles,
        padding: tokens.spacingVerticalS,
        borderRight: tokens.strokeWidthThin + ' solid ' + tokens.colorNeutralStroke2,
        backgroundColor: tokens.colorNeutralBackground1,
        '@media (max-width: 44rem)': {
          flexBasis: '11rem',
        },
      }),
      sidebarHeader: css({
        paddingBottom: tokens.spacingVerticalS,
      }),
      thumbnailList: css({
        minWidth: 0,
      }),
      thumbnail: css({
        display: 'block',
        width: '100%',
        padding: tokens.spacingVerticalXS,
        borderRadius: tokens.borderRadiusMedium,
        color: tokens.colorNeutralForeground1,
        textDecoration: 'none',
        '&:hover': {
          backgroundColor: tokens.colorNeutralBackground1Hover,
        },
        '&:focus-visible': {
          outline: tokens.strokeWidthThick + ' solid ' + tokens.colorStrokeFocus2,
          outlineOffset: tokens.strokeWidthThin,
        },
        '& .react-pdf__Page': {
          margin: '0 auto',
        },
      }),
      thumbnailActive: css({
        backgroundColor: tokens.colorBrandBackground2,
        '&:hover': {
          backgroundColor: tokens.colorBrandBackground2Hover,
        },
      }),
      outline: css({
        '& ul': {
          margin: 0,
          paddingLeft: tokens.spacingHorizontalM,
          listStyleType: 'none',
        },
        '& li': {
          marginBottom: tokens.spacingVerticalXXS,
        },
        '& a': {
          display: 'block',
          padding: tokens.spacingVerticalXS + ' ' + tokens.spacingHorizontalXS,
          borderRadius: tokens.borderRadiusSmall,
          color: tokens.colorNeutralForeground1,
          fontSize: tokens.fontSizeBase200,
          textDecoration: 'none',
        },
        '& a:hover': {
          backgroundColor: tokens.colorNeutralBackground1Hover,
          color: tokens.colorBrandForeground1,
        },
        '& a:focus-visible': {
          outline: tokens.strokeWidthThick + ' solid ' + tokens.colorStrokeFocus2,
          outlineOffset: tokens.strokeWidthThin,
        },
      }),
      pageViewport: css({
        boxSizing: 'border-box',
        flex: 1,
        minWidth: 0,
        minHeight: 0,
        overflow: 'auto',
        padding: tokens.spacingVerticalXL,
        backgroundColor: tokens.colorNeutralBackground3,
        ...brandScrollbarStyles,
      }),
      pageFrame: css({
        width: 'fit-content',
        maxWidth: '100%',
        margin: '0 auto ' + tokens.spacingVerticalXL,
        backgroundColor: tokens.colorNeutralBackground1,
        boxShadow: tokens.shadow16,
        '&:last-child': {
          marginBottom: 0,
        },
        '& .react-pdf__Page': {
          maxWidth: '100%',
        },
        '& canvas': {
          display: 'block',
          maxWidth: '100%',
          height: 'auto',
        },
      }),
      emptySidebar: css({
        padding: tokens.spacingVerticalM,
      }),
      state: css({
        width: '100%',
        padding: tokens.spacingVerticalXL,
      }),
    }),
    [],
  );
