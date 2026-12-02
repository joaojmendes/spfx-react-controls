import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

/** Emotion class names used by {@link ListItemAttachments}. */
export interface ListItemAttachmentsStyles {
  root: string;
  header: string;
  headerText: string;
  headerActions: string;
  countBadge: string;
  body: string;
  bodyDragOver: string;
  dragOverlay: string;
  placeholder: string;
  placeholderIcon: string;
  placeholderText: string;
  placeholderTitle: string;
  placeholderDescription: string;
  tiles: string;
  tile: string;
  tilePreview: string;
  tileIcon: string;
  tileThumbnail: string;
  tileOverlay: string;
  tileBody: string;
  tileName: string;
  tileMeta: string;
  list: string;
  listHeader: string;
  listRow: string;
  listRowCompact: string;
  listCellIcon: string;
  listCellName: string;
  listCellMeta: string;
  listCellActions: string;
  listIcon: string;
  hiddenInput: string;
  messageBar: string;
}

const styles: ListItemAttachmentsStyles = {
  root: css({
    boxSizing: 'border-box',
    width: '100%',
    minWidth: 0,
    fontFamily: tokens.fontFamilyBase,
    color: tokens.colorNeutralForeground1,
  }),
  header: css({
    minHeight: '32px',
  }),
  headerText: css({
    minWidth: 0,
  }),
  headerActions: css({
    flexShrink: 0,
  }),
  countBadge: css({
    flexShrink: 0,
  }),
  body: css({
    position: 'relative',
    minWidth: 0,
  }),
  bodyDragOver: css({
    outline: `${tokens.strokeWidthThick} dashed ${tokens.colorBrandStroke1}`,
    outlineOffset: tokens.spacingHorizontalXXS,
    borderRadius: tokens.borderRadiusLarge,
  }),
  dragOverlay: css({
    position: 'absolute',
    inset: 0,
    zIndex: 1,
    textAlign: 'center',
    borderRadius: tokens.borderRadiusLarge,
    border: `${tokens.strokeWidthThick} dashed ${tokens.colorBrandStroke1}`,
    backgroundColor: tokens.colorBrandBackground2,
    color: tokens.colorBrandForeground2,
    pointerEvents: 'none',
  }),
  placeholder: css({
    boxSizing: 'border-box',
    textAlign: 'center',
    border: `${tokens.strokeWidthThin} dashed ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusLarge,
    backgroundColor: tokens.colorNeutralBackground2,
    transitionProperty: 'background-color, border-color',
    transitionDuration: tokens.durationNormal,
    transitionTimingFunction: tokens.curveEasyEase,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground2Hover,
      borderColor: tokens.colorNeutralStroke1Hover,
    },
  }),
  placeholderIcon: css({
    width: '48px',
    height: '48px',
    borderRadius: tokens.borderRadiusCircular,
    backgroundColor: tokens.colorBrandBackground2,
    color: tokens.colorBrandForeground2,
    marginBottom: tokens.spacingVerticalXS,
  }),
  placeholderText: css({
    maxWidth: '32rem',
  }),
  placeholderTitle: css({
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
  }),
  placeholderDescription: css({
    color: tokens.colorNeutralForeground3,
  }),
  tiles: css({
    minWidth: 0,
  }),
  tile: css({
    position: 'relative',
    boxSizing: 'border-box',
    minWidth: 0,
    overflow: 'hidden',
    border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusLarge,
    backgroundColor: tokens.colorNeutralBackground1,
    boxShadow: tokens.shadow2,
    transitionProperty: 'box-shadow, border-color, transform',
    transitionDuration: tokens.durationNormal,
    transitionTimingFunction: tokens.curveEasyEase,
    ':hover': {
      boxShadow: tokens.shadow8,
      borderColor: tokens.colorNeutralStroke1Hover,
      transform: 'translateY(-1px)',
    },
    ':hover .lia-tile-overlay': {
      opacity: 1,
    },
  }),
  tilePreview: css({
    position: 'relative',
    height: '84px',
    backgroundColor: tokens.colorNeutralBackground3,
    borderBottom: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke3}`,
  }),
  tileIcon: css({
    width: '40px',
    height: '40px',
    objectFit: 'contain',
  }),
  tileThumbnail: css({
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    display: 'block',
  }),
  tileOverlay: css({
    position: 'absolute',
    inset: 0,
    backgroundColor: tokens.colorNeutralBackgroundAlpha,
    opacity: 0,
    transitionProperty: 'opacity',
    transitionDuration: tokens.durationFast,
    transitionTimingFunction: tokens.curveEasyEase,
  }),
  tileBody: css({
    minWidth: 0,
  }),
  tileName: css({
    display: 'block',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
  }),
  tileMeta: css({
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXXS,
    color: tokens.colorNeutralForeground3,
  }),
  list: css({
    border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusLarge,
    overflow: 'hidden',
    backgroundColor: tokens.colorNeutralBackground1,
  }),
  listHeader: css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) 96px 148px 96px',
    backgroundColor: tokens.colorNeutralBackground3,
    borderBottom: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
    color: tokens.colorNeutralForeground3,
  }),
  listRow: css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) 96px 148px 96px',
    minHeight: '44px',
    borderBottom: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke3}`,
    transitionProperty: 'background-color',
    transitionDuration: tokens.durationFaster,
    ':last-child': { borderBottom: 'none' },
    ':hover': { backgroundColor: tokens.colorNeutralBackground2Hover },
  }),
  listRowCompact: css({
    minHeight: '32px',
    padding: `${tokens.spacingVerticalXXS} ${tokens.spacingHorizontalM}`,
  }),
  listCellIcon: css({
    minWidth: 0,
  }),
  listCellName: css({
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    minWidth: 0,
  }),
  listCellMeta: css({
    color: tokens.colorNeutralForeground3,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  }),
  listCellActions: css({
    flexShrink: 0,
  }),
  listIcon: css({
    width: '20px',
    height: '20px',
    flexShrink: 0,
    objectFit: 'contain',
  }),
  hiddenInput: css({
    display: 'none',
  }),
  messageBar: css({
    width: '100%',
  }),
};

/** Returns the memoized Emotion class names of the control. */
export const useListItemAttachmentsStyles = (): ListItemAttachmentsStyles => styles;
