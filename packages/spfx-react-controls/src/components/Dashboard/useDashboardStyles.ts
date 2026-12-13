import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface IDashboardGridStyle {
  responsiveColumns: number;
  rowHeight: number;
  gridGap: number;
  containerHeight: React.CSSProperties['height'];
  showBackground: boolean;
}

export interface IDashboardCardWrapperStyle {
  transform: string | undefined;
  transition: string | undefined;
  isDragging: boolean;
  isPackedDragging: boolean;
  spanCols: number;
  spanRows: number;
  /** 1-based explicit grid row start (smart packing). Omitted for auto flow. */
  rowStart?: number;
  /** 1-based explicit grid column start (smart packing). Omitted for auto flow. */
  colStart?: number;
}

export const useDashboardStyles = (): {
  dashboardContainer: string;
  cardBody: string;
  chartContainer: string;
  chartContainerInner: string;
  cardInner: string;
  cardDescription: string;
  cardWrapper: string;
  cardWrapperDynamic: (opts: IDashboardCardWrapperStyle) => string;
  actionImageIcon: string;
  dragHandle: string;
  dragHandleActive: string;
  cardHeaderImage: string;
  dashboardGrid: (opts: IDashboardGridStyle) => string;
} => {
  return {
    /** Dynamic card wrapper class — pass DnD transform + span values. */
    cardWrapperDynamic: ({ transform, transition, isDragging, isPackedDragging, spanCols, spanRows, rowStart, colStart }) =>
      css({
        transform: transform ?? undefined,
        transition: transition ?? undefined,
        opacity: isDragging ? 0 : 1,
        outline: isPackedDragging
          ? `${tokens.strokeWidthThick} solid ${tokens.colorBrandStroke1}`
          : undefined,
        outlineOffset: isPackedDragging ? `-${tokens.strokeWidthThick}` : undefined,
        ...(rowStart !== undefined && colStart !== undefined
          ? {
              // Smart packing: explicit start positions plus the packed spans.
              gridRowStart: String(rowStart),
              gridColumnStart: String(colStart),
            }
          : {}),
        gridColumnEnd: `span ${spanCols}`,
        gridRowEnd: `span ${spanRows}`,
        minWidth: 0,
        minHeight: 0,
        width: '100%',
        height: '100%',
        overflow: 'visible',
        boxSizing: 'border-box',
        borderRadius: tokens.borderRadius2XLarge,
      }),

    /** Inner Card element — fixed size/overflow. */
    cardInner: css({
      width: '100%',
      height: '100%',
      minWidth: 0,
      minHeight: 0,
      overflow: 'hidden',
    }),

    /** Inner content area of a card. */
    chartContainerInner: css({
      minWidth: 0,
      minHeight: 0,
      overflow: 'auto',
    }),

    /** Drag handle when idle (grab cursor). */
    dragHandle: css({
      appearance: 'none',
      background: 'transparent',
      border: 0,
      color: tokens.colorNeutralForeground3,
      cursor: 'grab',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      lineHeight: 0,
      margin: 0,
      padding: 0,
      touchAction: 'none',
    }),

    /** Drag handle while actively dragging. */
    dragHandleActive: css({
      appearance: 'none',
      background: 'transparent',
      border: 0,
      color: tokens.colorNeutralForeground3,
      cursor: 'grabbing',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      lineHeight: 0,
      margin: 0,
      padding: 0,
      touchAction: 'none',
    }),

    /** Card header image thumbnail. */
    cardHeaderImage: css({
      width: 32,
      height: 32,
      objectFit: 'cover',
    }),

    /** Dynamic grid class — call with current responsive values. */
    dashboardGrid: ({ responsiveColumns, rowHeight, gridGap, containerHeight, showBackground }) =>
      css({
        height: containerHeight,
        display: 'grid',
        gridTemplateColumns: `repeat(${responsiveColumns}, minmax(0, 1fr))`,
        gridAutoRows: `${rowHeight}px`,
        gap: gridGap,
        alignItems: 'stretch',
        backgroundColor: showBackground ? tokens.colorNeutralBackground2 : 'transparent',
      }),

    /** Static container styles (scroll, overflow, scrollbar chrome). */
    dashboardContainer: css({
      padding: '20px',
      paddingTop: '0px',
      overflowY: 'auto',
      overflowX: 'hidden',
      '::-webkit-scrollbar': {
        width: '5px',
        height: '5px',
      },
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

    cardBody: css({
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      minHeight: '320px',
    }),

    chartContainer: css({
      flex: 1,
      width: '100%',
      minHeight: '280px',
    }),

    cardDescription: css({
      color: `${tokens.colorNeutralForeground2}`,
    }),

    actionImageIcon: css({
      width: '20px',
      height: '20px',
      objectFit: 'cover',
    }),

    cardWrapper: css({
      position: 'relative',
      height: '100%',
      minHeight: '300px',
      borderRadius: tokens.borderRadiusXLarge,
      background: `linear-gradient(135deg,
        color-mix(in srgb, ${tokens.colorNeutralBackground1} 78%, transparent) 0%,
        color-mix(in srgb, ${tokens.colorNeutralBackgroundAlpha2} 84%, transparent) 48%,
        color-mix(in srgb, ${tokens.colorNeutralBackground2} 68%, transparent) 100%)`,
      backdropFilter: 'blur(18px) saturate(112%)',
      WebkitBackdropFilter: 'blur(18px) saturate(112%)',
      border: `1px solid color-mix(
        in srgb,
        ${tokens.colorNeutralStrokeAlpha2} 64%,
        transparent
      )`,
      boxShadow: tokens.shadow16,
      transition: 'background 0.3s ease, backdrop-filter 0.3s ease, box-shadow 0.3s ease',
    }),
  };
};
