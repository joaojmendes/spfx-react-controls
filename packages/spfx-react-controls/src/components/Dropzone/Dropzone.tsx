/* eslint-disable @typescript-eslint/explicit-function-return-type */
import * as React from 'react';
import { useDropzone as useReactDropzone } from 'react-dropzone';
import { mergeClasses, Spinner } from '@fluentui/react-components';

import { DropzoneProvider } from './DropzoneContext';
import { DropzoneAccept, DropzoneIdle, DropzoneReject } from './DropzoneStatus';
import { useDropzoneStyles } from './useDropzoneStyles';
import { useDropzoneStrings } from '../../hooks/useLocalizationStrings';
import type { IDropzoneProps } from './IDropzoneProps';

const assignRef = <T,>(ref: React.Ref<T> | undefined, value: T) => {
  if (typeof ref === 'function') {
    ref(value);
  } else if (ref && typeof ref === 'object' && 'current' in ref) {
    (ref as React.MutableRefObject<T>).current = value;
  }
};

/**
 * Dropzone component for drag-and-drop file uploads.
 *
 * Built on top of `react-dropzone` and styled with Fluent UI 9 tokens.
 * Supports file type filtering, max size/count validation, loading/disabled states,
 * and conditional rendering via `Dropzone.Accept`, `Dropzone.Reject`, and `Dropzone.Idle`.
 *
 * @example
 * ```tsx
 * <Dropzone onDrop={handleDrop} accept={IMAGE_MIME_TYPE}>
 *   <Dropzone.Accept>
 *     <Text>Drop images here</Text>
 *   </Dropzone.Accept>
 *   <Dropzone.Reject>
 *     <Text>File type not accepted</Text>
 *   </Dropzone.Reject>
 *   <Dropzone.Idle>
 *     <Text>Drag images here or click to select</Text>
 *   </Dropzone.Idle>
 * </Dropzone>
 * ```
 */
export const Dropzone = Object.assign(
  React.forwardRef<HTMLDivElement, IDropzoneProps>((props, ref) => {
    const {
      onDrop,
      onDropAny,
      onReject,
      accept,
      multiple = true,
      maxSize = Infinity,
      maxFiles,
      name,
      disabled = false,
      loading = false,
      openRef,
      activateOnClick = true,
      activateOnDrag = true,
      activateOnKeyboard = true,
      dragEventsBubbling = true,
      onDragEnter,
      onDragLeave,
      onDragOver,
      onFileDialogCancel,
      onFileDialogOpen,
      preventDropOnDocument = true,
      useFsAccessApi = true,
      getFilesFromEvent,
      validator,
      enablePointerEvents = false,
      spinnerProps,
      inputProps,
      appearance = 'outline',
      borderRadius,
      className,
      styles: inlineStyles,
      children,
      'aria-label': ariaLabel,
      ...rest
    } = props;

    const dropzoneStrings = useDropzoneStrings();
    const dropzoneStyles = useDropzoneStyles(appearance, borderRadius);

    // Normalize accept prop: string[] → Accept object
    const normalizedAccept = Array.isArray(accept)
      ? accept.reduce<Record<string, string[]>>((acc, mime) => {
          acc[mime] = [];
          return acc;
        }, {})
      : accept;

    const { getRootProps, getInputProps, isDragActive, isDragAccept, isDragReject, open } =
      useReactDropzone({
        onDrop: onDropAny,
        onDropAccepted: onDrop,
        onDropRejected: onReject,
        disabled: disabled || loading,
        accept: normalizedAccept,
        multiple,
        maxSize,
        maxFiles,
        noClick: !activateOnClick,
        noDrag: !activateOnDrag,
        noDragEventsBubbling: !dragEventsBubbling,
        noKeyboard: !activateOnKeyboard,
        onDragEnter,
        onDragLeave,
        onDragOver,
        onFileDialogCancel,
        onFileDialogOpen,
        preventDropOnDocument,
        useFsAccessApi,
        validator,
        ...(getFilesFromEvent ? { getFilesFromEvent } : null),
      });

    // Expose the open function to the parent
    assignRef(openRef, open);

    const isAccepted = isDragActive && isDragAccept;
    const isRejected = isDragActive && isDragReject;
    const isIdle = !isAccepted && !isRejected;

    const rootClassName = mergeClasses(
      dropzoneStyles.root,
      isAccepted && dropzoneStyles.rootAccept,
      isRejected && dropzoneStyles.rootReject,
      (disabled || loading) && dropzoneStyles.rootDisabled,
      className,
    );

    // Strip out known props from rest so they don't leak to the DOM
    const {
      verticalSpacing: _vs,
      horizontalSpacing: _hs,
      paddingLeft: _pl,
      paddingRight: _pr,
      paddingTop: _pt,
      paddingBottom: _pb,
      padding: _pa,
      margin: _ma,
      marginLeft: _ml,
      marginRight: _mr,
      marginTop: _mt,
      marginBottom: _mb,
      background: _bg,
      width: _w,
      height: _h,
      maxWidth: _mw,
      maxHeight: _mh,
      ...domSafe
    } = rest as Record<string, unknown>;

    return (
      <DropzoneProvider value={{ accept: isAccepted, reject: isRejected, idle: isIdle }}>
        <div
          {...getRootProps({
            ref,
            className: rootClassName,
            style: inlineStyles,
            role: 'button',
            tabIndex: 0,
            'aria-label': ariaLabel ?? dropzoneStrings.dropHere,
            'aria-disabled': disabled || loading || undefined,
            ...domSafe,
          })}
        >
          {loading && (
            <div className={dropzoneStyles.loadingOverlay}>
              <Spinner size="medium" label={dropzoneStrings.loading} {...spinnerProps} />
            </div>
          )}

          <input {...getInputProps(inputProps)} name={name} />

          <div
            className={dropzoneStyles.inner}
            style={enablePointerEvents ? { pointerEvents: 'auto' } : undefined}
          >
            {children}
          </div>
        </div>
      </DropzoneProvider>
    );
  }),
  {
    Accept: DropzoneAccept,
    Reject: DropzoneReject,
    Idle: DropzoneIdle,
    displayName: 'Dropzone',
  },
);
