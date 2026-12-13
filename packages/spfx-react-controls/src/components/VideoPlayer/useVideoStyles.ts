/* eslint-disable @typescript-eslint/explicit-function-return-type */
import { css } from "@emotion/css";

import { IVideoPlayerProps } from "./VideoPlayer";

export const useVideoStyles = (props: IVideoPlayerProps) => {
  return {
    videoPlayerContainer: css({
      position: "relative",
      width: props.width ?? '100%',
      height: props.height ?? '100%',
      '& video': {
        objectFit: 'cover',
        width: '100%',
        height: '100%',
      },
    }),
    reactPlayer: css({
      position: "absolute",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
    }),
    playButton: css({
      position: "absolute",
      left: "50%",
      top: "50%",

      zIndex: 1,
      userSelect: "none",
    }),
  };
};
