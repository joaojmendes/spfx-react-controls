export interface IBackgroundVideoProps {
  /** Video URL — YouTube, Vimeo, or any direct file (MP4 / WebM / etc.) */
  src: string;
  /** Loop the video continuously. Default: true */
  loop?: boolean;
  /** Accessible label for the underlying iframe / video element */
  title?: string;
}
