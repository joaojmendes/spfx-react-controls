/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/explicit-function-return-type */

 

import React from 'react';
import ReactPlayerModule from 'react-player';
import type { ReactPlayerProps } from 'react-player';
import { useState } from 'react';
import { useVideoStyles } from './useVideoStyles';
import { useCommonStrings } from '../../hooks/useLocalizationStrings';

const isReactPlayerComponent = (value: unknown): value is React.ComponentType<ReactPlayerProps> =>
  typeof value === 'function';

const resolveReactPlayerComponent = (moduleValue: unknown): React.ComponentType<ReactPlayerProps> => {
  if (isReactPlayerComponent(moduleValue)) {
    return moduleValue;
  }

  if (
    typeof moduleValue === 'object' &&
    moduleValue !== null &&
    'default' in moduleValue &&
    isReactPlayerComponent(moduleValue.default)
  ) {
    return moduleValue.default;
  }

  throw new TypeError('react-player did not export a React component');
};

const ReactPlayerComponent = resolveReactPlayerComponent(ReactPlayerModule);

export interface IVideoPlayerProps {
  // ReactPlayerProps.ts

  url: string | string[] | MediaStream;
  playing?: boolean;
  loop?: boolean;
  controls?: boolean;
  volume?: number;
  muted?: boolean;
  playbackRate?: number;
  width?: string | number;
  height?: string | number;
  style?: React.CSSProperties;
  progressInterval?: number;
  playsinline?: boolean;
  pip?: boolean;
  stopOnUnmount?: boolean;
  light?: boolean | string;
  playIcon?: React.ReactElement;
  previewTabIndex?: number;
  fallback?: React.ReactElement;
  oEmbedUrl?: string;
  wrapper?: React.ElementType;
  config?: {
    youtube?: {
      playerVars?: Record<string, unknown>;
      embedOptions?: Record<string, unknown>;
      onUnstarted?: () => void;
    };
    facebook?: {
      appId?: string;
    };
    soundcloud?: {
      options?: Record<string, unknown>;
    };
    vimeo?: {
      playerOptions?: Record<string, unknown>;
    };
    file?: {
      attributes?: Record<string, unknown>;
      tracks?: {
        kind: string;
        src: string;
        srcLang: string;
        default?: boolean;
        label: string;
      }[];
      forceVideo?: boolean;
      forceAudio?: boolean;
      forceHLS?: boolean;
      forceDASH?: boolean;
      forceFLV?: boolean;
      hlsOptions?: Record<string, unknown>;
      hlsVersion?: string;
      dashVersion?: string;
      flvVersion?: string;
    };
    wistia?: {
      options?: Record<string, unknown>;
    };
    mixcloud?: {
      options?: Record<string, unknown>;
    };
    dailymotion?: {
      params?: Record<string, unknown>;
    };
    vidyard?: {
      options?: Record<string, unknown>;
    };
    kaltura?: {
      options?: Record<string, unknown>;
    };
    twitch?: {
      options?: Record<string, unknown>;
      playerId?: string;
    };
    streamable?: {
      options?: Record<string, unknown>;
    };
  };
  onReady?: (player: any) => void;
  onStart?: () => void;
  onPlay?: () => void;
  onEnablePIP?: () => void;
  onDisablePIP?: () => void;
  onPause?: () => void;
  onBuffer?: () => void;
  onBufferEnd?: () => void;
  onSeek?: (seconds: number) => void;
  onEnded?: () => void;
  onError?: (error: any, data?: any, hlsInstance?: any, hlsGlobal?: any) => void;
  onClickPreview?: () => void;
  onEnableControls?: () => void;
  onDisableControls?: () => void;
  onDuration?: (duration: number) => void;
  onProgress?: (state: { played: number; playedSeconds: number; loaded: number; loadedSeconds: number }) => void;
}

export const VideoPlayer = (props: IVideoPlayerProps) => {
  const { url, controls = true, width = "100%", height = "100%", loop = false, muted = false } = props;
  const [playing, setPlaying] = useState(props.playing ?? false);
  const classes = useVideoStyles(props);
  const commonStrings = useCommonStrings();

  // When native controls are on, pass NOTHING about playing state to ReactPlayer.
  // Any `playing` prop causes ReactPlayer to fight the browser's own play state,
  // especially when a ResizeObserver triggers parent re-renders — it calls
  // video.pause() every time it receives playing={false}.
  // Native controls own play/pause entirely in this mode.
  const playbackProps = controls
    ? {}
    : { playing, onPause: () => setPlaying(false), onPlay: () => setPlaying(true) };

  // Merge the internal file preload config with any config passed by the caller
  // (e.g. YouTube playerVars for background autoplay/loop/no-controls).
  const mergedConfig = {
    file: {
      attributes: { preload: 'metadata' },
      ...(props.config?.file ?? {}),
    },
    ...(props.config ? (({ file: _f, ...rest }) => rest)(props.config) : {}),
  };

  return (
    <div className={classes.videoPlayerContainer} role="region" aria-label={commonStrings.videoPlayer}>
      <ReactPlayerComponent
        url={url}
        controls={controls}
        width={width}
        height={height}
        loop={loop}
        muted={muted}
        playsinline
        config={mergedConfig as ReactPlayerProps['config']}
        {...playbackProps}
        className={classes.reactPlayer}
      />
     
    </div>
  );
};
