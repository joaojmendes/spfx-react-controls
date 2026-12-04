import { css, keyframes } from '@emotion/css';
import { tokens } from '@fluentui/react-components';
import type { PlaceholderSize, PlaceholderVariant } from './IPlaceholderProps';

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

interface PlaceholderMetrics {
  padding: string;
  gap: string;
  iconSize: string;
}

const sizeMetrics: Record<PlaceholderSize, PlaceholderMetrics> = {
  small: {
    padding: tokens.spacingVerticalM,
    gap: tokens.spacingHorizontalS,
    iconSize: tokens.fontSizeBase400,
  },
  medium: {
    padding: tokens.spacingVerticalXL,
    gap: tokens.spacingHorizontalM,
    iconSize: tokens.fontSizeBase500,
  },
  large: {
    padding: tokens.spacingVerticalXXL,
    gap: tokens.spacingHorizontalL,
    iconSize: tokens.fontSizeBase600,
  },
};

interface PlaceholderStyles {
  root: string;
  gap: string;
  icon: string;
  inlineContent: string;
  centeredContent: string;
  copy: string;
  compactCopy: string;
  centeredDescription: string;
  actions: string;
}

export const usePlaceholderStyles = (
  variant: PlaceholderVariant,
  size: PlaceholderSize,
  animate: boolean,
): PlaceholderStyles => {
  const isClassic = variant === 'default';
  const { padding, gap, iconSize } = sizeMetrics[size];
  const glyphSize = isClassic ? `calc(${iconSize} + ${tokens.spacingHorizontalM})` : iconSize;
  const markerSize = isClassic ? glyphSize : `calc(${iconSize} + ${tokens.spacingHorizontalL})`;

  const root = css({
    boxSizing: 'border-box',
    width: '100%',
    paddingInline: padding,
    paddingBlock: isClassic ? `calc(${padding} + ${tokens.spacingVerticalXXXL})` : padding,
    border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusLarge,
    backgroundColor: isClassic ? tokens.colorNeutralBackground3 : tokens.colorNeutralBackground2,
    ...(animate && {
      '@media (prefers-reduced-motion: no-preference)': {
        animation: `${fadeIn} ${tokens.durationFast} ${tokens.curveDecelerateMid}`,
      },
    }),
  });

  const icon = css({
    flexShrink: 0,
    inlineSize: markerSize,
    blockSize: markerSize,
    borderRadius: tokens.borderRadiusLarge,
    backgroundColor: isClassic ? undefined : tokens.colorBrandBackground2,
    color: isClassic ? tokens.colorNeutralForeground2 : tokens.colorBrandForeground2,
    fontSize: glyphSize,
    lineHeight: 1,
    '& > svg': {
      inlineSize: '1em',
      blockSize: '1em',
    },
    '& > img': {
      maxInlineSize: '100%',
      maxBlockSize: '100%',
      objectFit: 'contain',
    },
  });

  const inlineContent = css({ flex: 1, minWidth: 0 });
  const centeredContent = css({ maxWidth: '100%', textAlign: 'center' });
  const copy = css({ maxWidth: '100%', overflowWrap: 'anywhere' });
  const compactCopy = css(copy, { flex: '1 1 16ch', minWidth: 0 });
  const centeredDescription = css({ maxWidth: '48ch', alignSelf: 'center' });
  const actions = css({ maxWidth: '100%' });

  return { root, gap, icon, inlineContent, centeredContent, copy, compactCopy, centeredDescription, actions };
};
