import { css, keyframes } from '@emotion/css';
import { tokens } from '@fluentui/react-components';
import type { PlaceholderSize, PlaceholderVariant } from './IPlaceholderProps';

const placeholderEntrance = keyframes`
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

interface PlaceholderMetrics {
  padding: string;
  gap: string;
  tile: string;
  icon: string;
}

const sizeMetrics: Record<PlaceholderSize, PlaceholderMetrics> = {
  small: {
    padding: '16px 20px',
    gap: tokens.spacingHorizontalM,
    tile: '36px',
    icon: '18px',
  },
  medium: {
    padding: '28px 32px',
    gap: tokens.spacingHorizontalL,
    tile: '48px',
    icon: '24px',
  },
  large: {
    padding: '40px 48px',
    gap: tokens.spacingHorizontalXL,
    tile: '60px',
    icon: '30px',
  },
};

/**
 * Fluent-2-styled Placeholder surface.
 *
 * Combines a dashed neutral outline, a subtle vertical gradient, decorative
 * blurred brand orbs, a gradient icon tile with sparkle accents and a gentle
 * entrance animation — all driven by Fluent UI 9 design tokens so the control
 * follows the active SharePoint theme (light, dark, and brand colors).
 */
export const usePlaceholderStyles = (
  variant: PlaceholderVariant,
  size: PlaceholderSize,
) => {
  const metrics = sizeMetrics[size];

  const root = css({
    position: 'relative',
    overflow: 'hidden',
    boxSizing: 'border-box',
    display: 'flex',
    width: '100%',
    padding: metrics.padding,
    borderRadius: tokens.borderRadiusXLarge,
    border: `1.5px dashed ${tokens.colorNeutralStroke2}`,
    background: `linear-gradient(180deg, ${tokens.colorNeutralBackground2} 0%, ${tokens.colorNeutralBackground1} 100%)`,
    boxShadow: tokens.shadow2,
    transition:
      'border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease',
    animation: `${placeholderEntrance} 0.24s ease-out`,
    '&:hover': {
      borderColor: tokens.colorBrandStroke1,
      boxShadow: tokens.shadow8,
      transform: 'translateY(-2px)',
    },
    '@media (prefers-reduced-motion: reduce)': {
      animation: 'none',
      '&:hover': {
        transform: 'none',
      },
    },
  });

  const noAnimation = css({
    animation: 'none',
  });

  const layout = css(
    variant === 'compact'
      ? {
          flexDirection: 'row',
          alignItems: 'center',
          gap: metrics.gap,
        }
      : variant === 'centered'
        ? {
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            gap: metrics.gap,
          }
        : {
            flexDirection: 'row',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: metrics.gap,
          },
  );

  const content = css({
    flex: '1 1 240px',
    minWidth: 0,
  });

  const orb1 = css({
    position: 'absolute',
    top: '-60px',
    right: '-40px',
    width: '180px',
    height: '180px',
    borderRadius: '50%',
    backgroundColor: tokens.colorBrandBackground,
    opacity: 0.14,
    filter: 'blur(48px)',
    pointerEvents: 'none',
  });

  const orb2 = css({
    position: 'absolute',
    bottom: '-80px',
    left: '-30px',
    width: '220px',
    height: '220px',
    borderRadius: '50%',
    backgroundColor: tokens.colorBrandBackground2,
    opacity: 0.12,
    filter: 'blur(56px)',
    pointerEvents: 'none',
  });

  const badge = css({
    position: 'absolute',
    top: '12px',
    right: '12px',
    zIndex: 1,
  });

  const iconTile = css({
    position: 'relative',
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: metrics.tile,
    height: metrics.tile,
    borderRadius: '50%',
    color: tokens.colorNeutralForegroundOnBrand,
    background: `linear-gradient(135deg, ${tokens.colorBrandBackground} 0%, ${tokens.colorBrandBackgroundHover} 100%)`,
    boxShadow: `inset 0 1px 0 rgba(255, 255, 255, 0.25), ${tokens.shadow4}`,
  });

  const iconWrap = css({
    display: 'inline-flex',
    fontSize: metrics.icon,
    '& svg': {
      width: metrics.icon,
      height: metrics.icon,
    },
  });

  const sparkle1 = css({
    position: 'absolute',
    top: '-4px',
    right: '-6px',
    fontSize: '14px',
    color: tokens.colorBrandForeground1,
  });

  const sparkle2 = css({
    position: 'absolute',
    bottom: '-4px',
    left: '-6px',
    fontSize: '10px',
    color: tokens.colorBrandForeground2,
    opacity: 0.7,
  });

  const title = css({
    margin: 0,
    color: tokens.colorNeutralForeground1,
  });

  const description = css({
    margin: 0,
    color: tokens.colorNeutralForeground2,
  });

  const actions = css({
    marginTop: tokens.spacingVerticalM,
  });

  return {
    root,
    noAnimation,
    layout,
    content,
    orb1,
    orb2,
    badge,
    iconTile,
    iconWrap,
    sparkle1,
    sparkle2,
    title,
    description,
    actions,
  };
};
