import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

/** Emotion class names used by {@link ListItemComments}. */
export interface ListItemCommentsStyles {
  root: string;
  header: string;
  headerText: string;
  headerActions: string;
  countBadge: string;
  composer: string;
  composerBody: string;
  composerFooter: string;
  composerHint: string;
  composerAvatar: string;
  list: string;
  comment: string;
  commentHighlighted: string;
  commentAvatar: string;
  commentBody: string;
  commentHeader: string;
  commentAuthor: string;
  commentMeta: string;
  commentText: string;
  commentMention: string;
  commentActions: string;
  likeButton: string;
  likeButtonActive: string;
  replies: string;
  placeholder: string;
  placeholderIcon: string;
  placeholderTitle: string;
  placeholderDescription: string;
  messageBar: string;
  spinner: string;
  loadMore: string;
  sentinel: string;
}

const styles: ListItemCommentsStyles = {
  root: css({
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
    width: '100%',
    minWidth: 0,
    fontFamily: tokens.fontFamilyBase,
    color: tokens.colorNeutralForeground1,
  }),
  header: css({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacingHorizontalS,
    minHeight: '32px',
  }),
  headerText: css({
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
    minWidth: 0,
    fontWeight: tokens.fontWeightSemibold,
  }),
  headerActions: css({
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
    flexShrink: 0,
  }),
  countBadge: css({
    flexShrink: 0,
  }),
  composer: css({
    boxSizing: 'border-box',
    display: 'flex',
    gap: tokens.spacingHorizontalS,
    padding: tokens.spacingVerticalM,
    border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusLarge,
    backgroundColor: tokens.colorNeutralBackground1,
    boxShadow: tokens.shadow2,
    transitionProperty: 'border-color, box-shadow',
    transitionDuration: tokens.durationNormal,
    transitionTimingFunction: tokens.curveEasyEase,
    ':focus-within': {
      borderColor: tokens.colorBrandStroke1,
      boxShadow: tokens.shadow4,
    },
  }),
  composerAvatar: css({
    flexShrink: 0,
  }),
  composerBody: css({
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
    flex: 1,
    minWidth: 0,
  }),
  composerFooter: css({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: tokens.spacingHorizontalS,
    flexWrap: 'wrap',
  }),
  composerHint: css({
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase200,
  }),
  list: css({
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
    minWidth: 0,
  }),
  comment: css({
    boxSizing: 'border-box',
    display: 'flex',
    gap: tokens.spacingHorizontalS,
    padding: tokens.spacingVerticalM,
    border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusLarge,
    backgroundColor: tokens.colorNeutralBackground1,
    transitionProperty: 'background-color, border-color, box-shadow',
    transitionDuration: tokens.durationNormal,
    transitionTimingFunction: tokens.curveEasyEase,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
      borderColor: tokens.colorNeutralStroke1Hover,
      boxShadow: tokens.shadow4,
    },
  }),
  commentHighlighted: css({
    borderColor: tokens.colorBrandStroke1,
    backgroundColor: tokens.colorBrandBackground2,
    boxShadow: tokens.shadow8,
    ':hover': {
      backgroundColor: tokens.colorBrandBackground2Hover,
      borderColor: tokens.colorBrandStroke1,
    },
  }),
  commentAvatar: css({
    flexShrink: 0,
  }),
  commentBody: css({
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXXS,
    flex: 1,
    minWidth: 0,
  }),
  commentHeader: css({
    display: 'flex',
    alignItems: 'baseline',
    gap: tokens.spacingHorizontalXS,
    flexWrap: 'wrap',
    minWidth: 0,
  }),
  commentAuthor: css({
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
  }),
  commentMeta: css({
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase200,
  }),
  commentText: css({
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere',
    color: tokens.colorNeutralForeground1,
    lineHeight: tokens.lineHeightBase300,
  }),
  commentMention: css({
    color: tokens.colorBrandForegroundLink,
    fontWeight: tokens.fontWeightSemibold,
  }),
  commentActions: css({
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXXS,
    marginTop: tokens.spacingVerticalXXS,
  }),
  likeButton: css({
    color: tokens.colorNeutralForeground3,
  }),
  likeButtonActive: css({
    color: tokens.colorBrandForeground1,
  }),
  replies: css({
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
    marginTop: tokens.spacingVerticalS,
    paddingLeft: tokens.spacingHorizontalM,
    borderLeft: `${tokens.strokeWidthThick} solid ${tokens.colorNeutralStroke3}`,
  }),
  placeholder: css({
    boxSizing: 'border-box',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.spacingVerticalXS,
    padding: `${tokens.spacingVerticalXL} ${tokens.spacingHorizontalL}`,
    textAlign: 'center',
    border: `${tokens.strokeWidthThin} dashed ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusLarge,
    backgroundColor: tokens.colorNeutralBackground2,
  }),
  placeholderIcon: css({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '48px',
    height: '48px',
    borderRadius: tokens.borderRadiusCircular,
    backgroundColor: tokens.colorBrandBackground2,
    color: tokens.colorBrandForeground2,
    marginBottom: tokens.spacingVerticalXS,
  }),
  placeholderTitle: css({
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
  }),
  placeholderDescription: css({
    color: tokens.colorNeutralForeground3,
    maxWidth: '32rem',
  }),
  messageBar: css({
    width: '100%',
  }),
  spinner: css({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: tokens.spacingVerticalL,
  }),
  loadMore: css({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: tokens.spacingVerticalS,
  }),
  sentinel: css({
    height: '1px',
    width: '100%',
  }),
};

/** Returns the memoized Emotion class names of the control. */
export const useListItemCommentsStyles = (): ListItemCommentsStyles => styles;
