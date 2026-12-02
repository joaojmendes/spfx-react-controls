import * as React from 'react';

/** Handlers that turn any element into a file drop target. */
export interface IFileDropHandlers {
  onDragEnter: React.DragEventHandler<HTMLElement>;
  onDragOver: React.DragEventHandler<HTMLElement>;
  onDragLeave: React.DragEventHandler<HTMLElement>;
  onDrop: React.DragEventHandler<HTMLElement>;
}

export interface IUseFileDropOptions {
  /** Receives the files released on the drop target. */
  onFiles: (files: File[]) => void | Promise<void>;
  /** Disables the drop target entirely. */
  disabled?: boolean;
}

export interface IUseFileDropResult extends IFileDropHandlers {
  /** `true` while a file drag is hovering the drop target. */
  isDragOver: boolean;
}

const hasDraggedFiles = (event: React.DragEvent<HTMLElement>): boolean =>
  Array.from(event.dataTransfer?.types ?? []).includes('Files');

/**
 * Tracks a file drag over an element and reports the dropped files.
 *
 * `dragenter`/`dragleave` fire for every child element, so a depth counter is
 * used to know when the pointer has really left the drop target.
 */
export const useFileDrop = ({
  onFiles,
  disabled = false,
}: IUseFileDropOptions): IUseFileDropResult => {
  const [isDragOver, setIsDragOver] = React.useState(false);
  const dragDepth = React.useRef(0);

  const onDragEnter = React.useCallback(
    (event: React.DragEvent<HTMLElement>) => {
      if (disabled || !hasDraggedFiles(event)) {
        return;
      }
      event.preventDefault();
      dragDepth.current += 1;
      setIsDragOver(true);
    },
    [disabled],
  );

  const onDragOver = React.useCallback(
    (event: React.DragEvent<HTMLElement>) => {
      if (disabled || !hasDraggedFiles(event)) {
        return;
      }
      // Without this the browser opens the file instead of firing `drop`.
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
    },
    [disabled],
  );

  const onDragLeave = React.useCallback((event: React.DragEvent<HTMLElement>) => {
    event.preventDefault();
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) {
      setIsDragOver(false);
    }
  }, []);

  const onDrop = React.useCallback(
    (event: React.DragEvent<HTMLElement>) => {
      event.preventDefault();
      dragDepth.current = 0;
      setIsDragOver(false);

      if (disabled) {
        return;
      }

      const dropped = Array.from(event.dataTransfer?.files ?? []);
      if (dropped.length) {
        void onFiles(dropped);
      }
    },
    [disabled, onFiles],
  );

  return { isDragOver, onDragEnter, onDragOver, onDragLeave, onDrop };
};
