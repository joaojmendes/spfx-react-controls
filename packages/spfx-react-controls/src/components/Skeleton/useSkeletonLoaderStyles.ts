// Skeleton loader styles hook
import { css, keyframes } from '@emotion/css';

// Keyframes (static, shared across all instances)

export const pulseKf = keyframes({
  '0%, 100%': { opacity: 1 },
  '50%': { opacity: 0.4 },
});

export const shimmerKf = keyframes({
  '0%': { backgroundPosition: '200% 0' },
  '100%': { backgroundPosition: '-200% 0' },
});

export const fadeInKf = keyframes({
  from: { opacity: 0 },
  to: { opacity: 1 },
});

// Static class names

const containerStyle = css({
  position: 'relative',
});

const overlayStyle = css({
  position: 'absolute',
  inset: 0,
  overflow: 'hidden',
});

const hiddenContentStyle = css({
  visibility: 'hidden',
  pointerEvents: 'none',
});

const fallbackOverlayStyle = css({
  position: 'absolute',
  inset: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
});

// Static inline style object (avoids re-allocation)

export const bonesContainerStyle: React.CSSProperties = {
  position: 'relative',
  width: '100%',
  height: '100%',
};

// Hook

export const useSkeletonLoaderStyles = () => ({
  container: containerStyle,
  overlay: overlayStyle,
  hiddenContent: hiddenContentStyle,
  fallbackOverlay: fallbackOverlayStyle,
});
