import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export const useColorPickerStyles = () => {
  // ─── Shared ───────────────────────────────────────────────────────────
  const pointer = css({
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: '50%',
    border: `2px solid ${tokens.colorNeutralBackground1}`,
    boxShadow: tokens.shadow4,
    transform: 'translate(-50%, -50%)',
    pointerEvents: 'none',
    boxSizing: 'border-box',
  });

  const interactiveContainer = css({
    position: 'relative',
    touchAction: 'none',
    userSelect: 'none',
    outline: 'none',
    cursor: 'crosshair',
    '&:focus-visible': {
      outline: `2px solid ${tokens.colorBrandStroke1}`,
      outlineOffset: 2,
    },
  });

  // ─── Saturation ───────────────────────────────────────────────────────
  const saturation = css({
    position: 'relative',
    width: '100%',
    borderRadius: tokens.borderRadiusMedium,
    overflow: 'hidden',
    cursor: 'crosshair',
  });

  // ─── Hue / Alpha shared bar ───────────────────────────────────────────
  const bar = css({
    position: 'relative',
    borderRadius: tokens.borderRadiusMedium,
    overflow: 'hidden',
    cursor: 'crosshair',
  });

  const checkerboard = css({
    backgroundImage:
      'url("data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAADFJREFUOE9jZGBgEGHAD97gk2YcNYBhmIQBgWSAP52AwoaFBQJouucRlsGnBCgGDAYAAIpGBAWLkEGCAAAAAElFTkSuQmCC")',
    backgroundSize: '8px 8px',
    backgroundPosition: '0 0, 4px 4px',
    position: 'absolute',
    inset: 0,
    borderRadius: 'inherit',
  });

  // ─── Swatch ───────────────────────────────────────────────────────────
  const swatchContainer = css({
    display: 'flex',
    flexWrap: 'wrap',
    gap: tokens.spacingHorizontalXS,
  });

  const swatch = css({
    position: 'relative',
    borderRadius: tokens.borderRadiusSmall,
    cursor: 'pointer',
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    boxSizing: 'border-box',
    transition: `transform 120ms ease, box-shadow 120ms ease`,
    outline: 'none',
    '&:hover': {
      transform: 'scale(1.2)',
      zIndex: 1,
      boxShadow: '0 0 0 2px rgba(255,255,255,0.8), 0 2px 6px rgba(0,0,0,0.3)',
    },
    '&:focus-visible': {
      outline: `2px solid ${tokens.colorBrandStroke1}`,
      outlineOffset: 2,
    },
  });

  const swatchSelected = css({
    transform: 'scale(1.2)',
    zIndex: 1,
    boxShadow: `0 0 0 1px ${tokens.colorBrandStroke1}`,
  });

  // ─── Editable Input ──────────────────────────────────────────────────
  const editableInputContainer = css({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: tokens.spacingVerticalXXS,
    flex: 1,
    minWidth: 36,
    overflow: 'hidden',
  });

  const editableInputLabel = css({
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground3,
    lineHeight: tokens.lineHeightBase200,
    textTransform: 'uppercase',
  });

  // ─── Sketch ───────────────────────────────────────────────────────────
  const sketchContainer = css({
    padding: tokens.spacingHorizontalM,
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorNeutralBackground1,
    boxShadow: tokens.shadow8,
    boxSizing: 'border-box',
  });

  // ─── Chrome ───────────────────────────────────────────────────────────
  const chromeContainer = css({
    padding: tokens.spacingHorizontalM,
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorNeutralBackground1,
    boxShadow: tokens.shadow8,
    boxSizing: 'border-box',
  });

  const chromePreview = css({
    width: 28,
    height: 28,
    borderRadius: '50%',
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    boxSizing: 'border-box',
    flexShrink: 0,
  });

  // ─── Colorful ─────────────────────────────────────────────────────────
  const colorfulContainer = css({
    borderRadius: tokens.borderRadiusMedium,
    overflow: 'hidden',
  });

  // ─── Wheel ────────────────────────────────────────────────────────────
  const wheelContainer = css({
    position: 'relative',
    borderRadius: '50%',
    overflow: 'hidden',
  });

  // ─── Circle ───────────────────────────────────────────────────────────
  const circleContainer = css({
    display: 'flex',
    flexWrap: 'wrap',
    gap: tokens.spacingHorizontalS,
    justifyContent: 'center',
  });

  const circlePoint = css({
    borderRadius: '50%',
    cursor: 'pointer',
    border: '2px solid transparent',
    transition: `border-color ${tokens.durationNormal} ${tokens.curveEasyEase}`,
    outline: 'none',
    '&:hover': {
      opacity: 0.85,
    },
    '&:focus-visible': {
      outline: `2px solid ${tokens.colorBrandStroke1}`,
      outlineOffset: 2,
    },
  });

  const circlePointSelected = css({
    borderColor: tokens.colorNeutralBackground1,
    boxShadow: `0 0 0 2px ${tokens.colorNeutralStroke1}`,
  });

  // ─── Compact ──────────────────────────────────────────────────────────
  const compactContainer = css({
    padding: tokens.spacingHorizontalS,
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorNeutralBackground1,
    boxShadow: tokens.shadow4,
    boxSizing: 'border-box',
    width: 'fit-content',
  });

  // ─── Block ────────────────────────────────────────────────────────────
  const blockContainer = css({
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorNeutralBackground1,
    boxShadow: tokens.shadow8,
    overflow: 'hidden',
    boxSizing: 'border-box',
  });

  const blockHeader = css({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: 110,
    position: 'relative',
    fontSize: tokens.fontSizeHero800,
    fontWeight: tokens.fontWeightBold,
  });

  const blockTriangle = css({
    position: 'absolute',
    bottom: -6,
    left: '50%',
    transform: 'translateX(-50%)',
    width: 0,
    height: 0,
    borderLeft: '6px solid transparent',
    borderRight: '6px solid transparent',
  });

  // ─── Material ─────────────────────────────────────────────────────────
  const materialContainer = css({
    width: 98,
    padding: tokens.spacingHorizontalM,
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorNeutralBackground1,
    boxShadow: tokens.shadow8,
    boxSizing: 'border-box',
  });

  const materialInputUnderline = css({
    width: '100%',
    height: 2,
    marginTop: tokens.spacingVerticalXXS,
    borderRadius: tokens.borderRadiusSmall,
  });

  // ─── Github ───────────────────────────────────────────────────────────
  const githubContainer = css({
    padding: tokens.spacingHorizontalM,
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorNeutralBackground1,
    boxShadow: tokens.shadow8,
    boxSizing: 'border-box',
    position: 'relative',
  });

  const githubArrow = css({
    position: 'absolute',
    width: 0,
    height: 0,
  });

  // ─── Slider ───────────────────────────────────────────────────────────
  const sliderContainer = css({
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
  });

  return {
    pointer,
    interactiveContainer,
    saturation,
    bar,
    checkerboard,
    swatchContainer,
    swatch,
    swatchSelected,
    editableInputContainer,
    editableInputLabel,
    sketchContainer,
    chromeContainer,
    chromePreview,
    colorfulContainer,
    wheelContainer,
    circleContainer,
    circlePoint,
    circlePointSelected,
    compactContainer,
    blockContainer,
    blockHeader,
    blockTriangle,
    materialContainer,
    materialInputUnderline,
    githubContainer,
    githubArrow,
    sliderContainer,
  };
};
