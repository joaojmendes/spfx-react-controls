/* eslint-disable @typescript-eslint/explicit-function-return-type */
import * as React from "react";
import { mergeClasses } from "@fluentui/react-components";

import { BackgroundImage } from "../BackgroundImage";
import { VideoPlayer } from "../VideoPlayer";
import { Stack } from "../Stack";
import { IHeroItem, IHeroProps } from "./IHeroProps";
import { HeroOverlay } from "./HeroOverlay";
import { useHeroStyles } from "./useHeroStyles";

export interface IHeroItemProps {
  item: IHeroItem;
  heroProps: IHeroProps;
  containerWidth: number;
  /** Optional extra class for the outer wrapper (e.g. mosaicPrimary span) */
  className?: string;
  /** Explicit pixel height for the cell (used in grid / filmstrip) */
  itemHeight?: string | number;
}

interface INativeHeroVideoProps {
  src: string;
  title?: string;
  poster?: string;
  className?: string;
  controls?: boolean;
  autoPlay?: boolean;
  loop?: boolean;
}

const directVideoUrlPattern = /\.(mp4|webm|ogg|ogv|mov|m4v)(\?|#|$)/i;

const providerVideoUrlPattern =
  /(youtube\.com|youtu\.be|vimeo\.com|dailymotion\.com|twitch\.tv|soundcloud\.com|facebook\.com|fb\.watch|streamable\.com|wistia\.(com|net)|mixcloud\.com)/i;

const getUrlPathName = (url: string): string => {
  try {
    return new URL(url, window.location.origin).pathname;
  } catch {
    return url;
  }
};

const isDirectVideoUrl = (url?: string): boolean => {
  if (!url) {
    return false;
  }

  return directVideoUrlPattern.test(getUrlPathName(url));
};

const isProviderVideoUrl = (url?: string): boolean =>
  Boolean(url && providerVideoUrlPattern.test(url));

const shouldUseNativeVideo = (url?: string): boolean => {
  if (!url) {
    return false;
  }

  if (isDirectVideoUrl(url)) {
    return true;
  }

  return !isProviderVideoUrl(url);
};

const NativeHeroVideo: React.FC<INativeHeroVideoProps> = React.memo(
  ({
    src,
    title,
    poster,
    className,
    controls = false,
    autoPlay,
    loop = true,
  }) => {
    const videoRef = React.useRef<HTMLVideoElement | null>(null);
    const shouldAutoPlay = autoPlay ?? !controls;
    const shouldMute = shouldAutoPlay;

    const applyPlaybackAttributes = React.useCallback(
      (video: HTMLVideoElement): void => {
        video.muted = shouldMute;
        video.defaultMuted = shouldMute;
        video.playsInline = true;

        if (shouldAutoPlay) {
          video.setAttribute("autoplay", "");
          video.setAttribute("muted", "");
        } else {
          video.removeAttribute("autoplay");

          if (!shouldMute) {
            video.removeAttribute("muted");
          }
        }

        video.setAttribute("playsinline", "");
        video.setAttribute("webkit-playsinline", "");
      },
      [shouldAutoPlay, shouldMute],
    );

    const tryPlay = React.useCallback((): void => {
      const video = videoRef.current;

      if (!video || !shouldAutoPlay) {
        return;
      }

      applyPlaybackAttributes(video);

      const playPromise = video.play();

      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          // Browser autoplay policies can still block playback. Keep rendering the video.
        });
      }
    }, [applyPlaybackAttributes, shouldAutoPlay]);

    const setVideoRef = React.useCallback(
      (element: HTMLVideoElement | null): void => {
        videoRef.current = element;

        if (!element) {
          return;
        }

        applyPlaybackAttributes(element);
      },
      [applyPlaybackAttributes],
    );

    React.useEffect(() => {
      const video = videoRef.current;

      if (!video) {
        return;
      }

      applyPlaybackAttributes(video);

      if (!shouldAutoPlay) {
        video.pause();
        return;
      }

      window.requestAnimationFrame(() => {
        tryPlay();
      });
    }, [applyPlaybackAttributes, shouldAutoPlay, src, tryPlay]);

    return (
      <video
        ref={setVideoRef}
        key={src}
        src={src}
        title={title}
        aria-label={title}
        className={className}
        controls={controls}
        autoPlay={shouldAutoPlay}
        loop={loop}
        muted={shouldMute}
        playsInline
        preload={shouldAutoPlay ? "auto" : "metadata"}
        poster={poster}
        onCanPlay={tryPlay}
        onLoadedData={tryPlay}
        onLoadedMetadata={tryPlay}
      />
    );
  },
);

export const HeroItem: React.FC<IHeroItemProps> = React.memo(
  ({ item, heroProps, containerWidth, className, itemHeight }) => {
    const { item: itemClass, nativeVideo } = useHeroStyles(
      heroProps,
      containerWidth,
    );

    const resolvedHeight =
      itemHeight !== undefined
        ? typeof itemHeight === "number"
          ? `${itemHeight}px`
          : itemHeight
        : "100%";

    const isVideo = item.mediaType === "video";
    const useNativeVideo = isVideo && shouldUseNativeVideo(item.src);
    const showVideoControls = item.videoControls !== false;
    // Autoplay is now independent from control visibility: default to true
    // for background hero videos unless explicitly opted out.
    const shouldAutoPlayNativeVideo = item.autoPlay ?? true;

    return (
      <Stack
        className={mergeClasses(itemClass, className)}
        height={resolvedHeight}
        role="region"
        aria-label={item.alt ?? item.title ?? item.src}
      >
        {item.mediaType === "image" ? (
          <BackgroundImage src={item.src} style={{ height: "100%" }}>
            <HeroOverlay
              item={item}
              heroProps={heroProps}
              containerWidth={containerWidth}
            />
          </BackgroundImage>
        ) : useNativeVideo ? (
          <>
            <NativeHeroVideo
              src={item.src}
              title={item.alt ?? item.title}
              className={nativeVideo}
              controls={showVideoControls}
              autoPlay={shouldAutoPlayNativeVideo}
              loop={item.loop}
            />
            <HeroOverlay
              item={item}
              heroProps={heroProps}
              containerWidth={containerWidth}
              mediaType={showVideoControls ? "video" : "image"}
            />
          </>
        ) : (
          <>
            <VideoPlayer
              url={item.src}
              width="100%"
              height={resolvedHeight}
              controls={showVideoControls}
              playing={item.autoPlay}
              loop={item.loop}
              muted={item.autoPlay}
              playsinline
            />
            <HeroOverlay
              item={item}
              heroProps={heroProps}
              containerWidth={containerWidth}
              mediaType={showVideoControls ? "video" : "image"}
            />
          </>
        )}
      </Stack>
    );
  },
);
