/* eslint-disable @typescript-eslint/explicit-function-return-type */
import * as React from 'react';

import { IBackgroundVideoProps } from './IBackgroundVideoProps';
import { useCommonStrings } from '../../hooks/useLocalizationStrings';


type VideoSourceKind = 'youtube' | 'vimeo' | 'file';

interface VideoSource {
  kind: VideoSourceKind;
  id: string;
}

function detectVideoSource(src: string): VideoSource {
  try {
    const u = new URL(src);
    if (u.hostname.includes('youtube.com')) {
      return { kind: 'youtube', id: u.searchParams.get('v') ?? '' };
    }
    if (u.hostname.includes('youtu.be')) {
      return { kind: 'youtube', id: u.pathname.slice(1).split('?')[0] };
    }
    if (u.hostname.includes('vimeo.com')) {
      return { kind: 'vimeo', id: u.pathname.replace(/^\//, '').split('/')[0] };
    }
  } catch {
    // fall through
  }
  return { kind: 'file', id: '' };
}


const wrapperStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  overflow: 'hidden',
  pointerEvents: 'none',
};

/**
 * Centres a 16:9 iframe inside any container without letterboxing.
 * The iframe is placed at the middle then pushed out by 50 % on each axis so
 * it always covers all four edges regardless of the container's aspect ratio.
 */
const iframeStyle: React.CSSProperties = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  width: 'auto',
  height: 'auto',
  minWidth: '100%',
  minHeight: '100%',
  aspectRatio: '16 / 9',
  transform: 'translate(-50%, -50%)',
  border: 'none',
  pointerEvents: 'none',
};


/**
 * Renders an auto-playing, muted, full-cover background video.
 *
 * Supports:
 * - **YouTube** (`youtube.com/watch?v=…` or `youtu.be/…`) — raw iframe embed
 * - **Vimeo** (`vimeo.com/…`) — raw iframe with `background=1` (Vimeo's
 *   built-in ambient mode: silent, auto-play, no UI chrome)
 * - **Direct file** (`.mp4`, `.webm`, etc.) — native `<video>` element with
 *   `objectFit: cover`
 *
 * The component always fills its nearest `position: relative` ancestor.
 * Wrap it in a positioned container and place your overlay content on top.
 *
 * @example
 * ```tsx
 * <div style={{ position: 'relative', height: 400 }}>
 *   <BackgroundVideo src="https://www.youtube.com/watch?v=Lu4cWjsS_Po" loop />
 *   <MyOverlay />
 * </div>
 * ```
 */
export const BackgroundVideo: React.FC<IBackgroundVideoProps> = ({ src, loop = true, title }) => {
  const commonStrings = useCommonStrings();
  const resolvedTitle = title ?? commonStrings.backgroundVideo;
  const source = detectVideoSource(src);

  if (source.kind === 'youtube' && source.id) {
    const yt = source.id;
    const loopParams = loop ? `&loop=1&playlist=${yt}` : '';
    return (
      <div style={wrapperStyle}>
        <iframe
          src={`https://www.youtube.com/embed/${yt}?autoplay=1&mute=1${loopParams}&controls=0&showinfo=0&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1&enablejsapi=1`}
          allow="autoplay; encrypted-media"
          title={resolvedTitle}
          style={iframeStyle}
        />
      </div>
    );
  }

  if (source.kind === 'vimeo' && source.id) {
    const loopParam = loop ? '&loop=1' : '';
    return (
      <div style={wrapperStyle}>
        <iframe
          src={`https://player.vimeo.com/video/${source.id}?autoplay=1&muted=1${loopParam}&background=1&byline=0&title=0&portrait=0`}
          allow="autoplay; fullscreen"
          title={resolvedTitle}
          style={iframeStyle}
        />
      </div>
    );
  }

  // Direct file — native <video> with objectFit cover
  return (
    <video
      src={src}
      autoPlay
      loop={loop}
      muted
      playsInline
      title={resolvedTitle}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        pointerEvents: 'none',
      }}
    />
  );
};

BackgroundVideo.displayName = 'BackgroundVideo';
