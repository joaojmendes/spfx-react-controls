/* eslint-disable @typescript-eslint/explicit-function-return-type */
import * as React from 'react';
import { Portal } from '@fluentui/react-components';
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

import { Dropzone } from './Dropzone';
import type { IDropzoneFullScreenProps, FileWithPath, FileRejection } from './IDropzoneProps';

/**
 * DropzoneFullScreen component.
 *
 * Listens for document-level drag events and shows a full-screen overlay
 * when files are dragged into the browser window. Uses a counter to correctly
 * handle nested element dragenter/dragleave events.
 *
 * @example
 * ```tsx
 * <DropzoneFullScreen
 *   onDrop={handleDrop}
 *   accept={IMAGE_MIME_TYPE}
 * />
 * ```
 */
export const DropzoneFullScreen = React.forwardRef<HTMLDivElement, IDropzoneFullScreenProps>(
  (props, ref) => {
    const {
      active = true,
      zIndex = 9999,
      onDrop,
      onReject,
      children,
      className,
      ...rest
    } = props;

    const [counter, setCounter] = React.useState(0);
    const [visible, setVisible] = React.useState(false);

    React.useEffect(() => {
      if (counter === 0) {
        setVisible(false);
      }
    }, [counter]);

    React.useEffect(() => {
      if (!active) return;

      const handleDragEnter = (event: DragEvent) => {
        if (event.dataTransfer?.types.includes('Files')) {
          event.preventDefault();
          setCounter((prev) => prev + 1);
          setVisible(true);
        }
      };

      const handleDragLeave = () => {
        setCounter((prev) => prev - 1);
      };

      const handleDragOver = (event: DragEvent) => {
        if (event.dataTransfer?.types.includes('Files')) {
          event.preventDefault();
        }
      };

      const handleDrop = (event: DragEvent) => {
        event.preventDefault();
        setCounter(0);
        setVisible(false);
      };

      document.addEventListener('dragenter', handleDragEnter, false);
      document.addEventListener('dragleave', handleDragLeave, false);
      document.addEventListener('dragover', handleDragOver, false);
      document.addEventListener('drop', handleDrop, false);

      return () => {
        document.removeEventListener('dragenter', handleDragEnter, false);
        document.removeEventListener('dragleave', handleDragLeave, false);
        document.removeEventListener('dragover', handleDragOver, false);
        document.removeEventListener('drop', handleDrop, false);
      };
    }, [active]);

    const handleDrop = React.useCallback(
      (files: FileWithPath[]) => {
        onDrop?.(files);
        setVisible(false);
        setCounter(0);
      },
      [onDrop],
    );

    const handleReject = React.useCallback(
      (fileRejections: FileRejection[]) => {
        onReject?.(fileRejections);
        setVisible(false);
        setCounter(0);
      },
      [onReject],
    );

    if (!visible) return null;

    const fullScreenOverlay = css({
      position: 'fixed',
      inset: 0,
      display: visible ? 'flex' : 'none',
      alignItems: 'center',
      justifyContent: 'center',
      padding: tokens.spacingVerticalXXXL + ' ' + tokens.spacingHorizontalXXXL,
      backgroundColor: tokens.colorBackgroundOverlay,
      zIndex: zIndex as number,
    });

    const innerDropzone = css({
      width: '100%',
      maxWidth: '600px',
      minHeight: '200px',
    });

    return (
      <Portal>
        <div ref={ref} className={fullScreenOverlay}>
          <Dropzone
            {...rest}
            activateOnClick={false}
            onDrop={handleDrop}
            onReject={handleReject}
            className={innerDropzone}
          >
            {children}
          </Dropzone>
        </div>
      </Portal>
    );
  },
);

DropzoneFullScreen.displayName = 'DropzoneFullScreen';
