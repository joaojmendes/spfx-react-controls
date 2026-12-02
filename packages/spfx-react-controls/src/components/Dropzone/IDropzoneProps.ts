import type { Accept, DropEvent, FileError, FileRejection, FileWithPath } from 'react-dropzone';
import type { SpinnerProps } from '@fluentui/react-components';
import { IBaseProps } from '../baseComponentProps/IBaseProps';

/**
 * Visual appearance of the Dropzone
 */
export type DropzoneAppearance = 'outline' | 'filled';

/**
 * Props for the Dropzone component
 */
export interface IDropzoneProps extends IBaseProps {
  /** Called when valid files are dropped or selected */
  onDrop: (files: FileWithPath[]) => void;

  /** Called when any files are dropped (both accepted and rejected) */
  onDropAny?: (files: FileWithPath[], fileRejections: FileRejection[]) => void;

  /** Called when dropped files do not meet file restrictions */
  onReject?: (fileRejections: FileRejection[]) => void;

  /**
   * Mime types of the files that the dropzone accepts.
   * By default, the dropzone accepts all file types.
   *
   * @example
   * // Using Accept object
   * accept={{ 'image/*': ['.png', '.jpg'] }}
   *
   * @example
   * // Using string array
   * accept={['image/png', 'image/jpeg']}
   */
  accept?: Accept | string[];

  /** Whether multiple files can be dropped or selected @default true */
  multiple?: boolean;

  /** Maximum file size in bytes @default Infinity */
  maxSize?: number;

  /** Maximum number of files that can be picked at once */
  maxFiles?: number;

  /** Name of the form control, submitted with the form as a name/value pair */
  name?: string;

  /** Whether the dropzone is disabled @default false */
  disabled?: boolean;

  /** Whether a loading overlay should be displayed @default false */
  loading?: boolean;

  /** A ref function which when called opens the file system file picker */
  openRef?: React.RefObject<(() => void) | undefined>;

  /** Whether clicking on the dropzone opens the file selection dialog @default true */
  activateOnClick?: boolean;

  /** Whether drag-and-drop is enabled @default true */
  activateOnDrag?: boolean;

  /** Whether Space/Enter opens the file selection dialog @default true */
  activateOnKeyboard?: boolean;

  /** Whether drag event propagation to parents is stopped @default true */
  dragEventsBubbling?: boolean;

  /** Called when the dragenter event occurs */
  onDragEnter?: (event: React.DragEvent<HTMLElement>) => void;

  /** Called when the dragleave event occurs */
  onDragLeave?: (event: React.DragEvent<HTMLElement>) => void;

  /** Called when the dragover event occurs */
  onDragOver?: (event: React.DragEvent<HTMLElement>) => void;

  /** Called when user closes the file selection dialog with no selection */
  onFileDialogCancel?: () => void;

  /** Called when user opens the file selection dialog */
  onFileDialogOpen?: () => void;

  /** Whether to prevent dropped items from taking over the browser window @default true */
  preventDropOnDocument?: boolean;

  /** Whether to use the File System Access API @default true */
  useFsAccessApi?: boolean;

  /** Custom file aggregator */
  getFilesFromEvent?: (event: DropEvent) => Promise<Array<File | DataTransferItem>>;

  /** Custom validation function. Return null if no errors. */
  validator?: <T extends File>(file: T) => FileError | FileError[] | null;

  /** Whether pointer events should be enabled on inner content @default false */
  enablePointerEvents?: boolean;

  /** Props passed down to the Fluent UI Spinner shown during loading */
  spinnerProps?: Partial<SpinnerProps>;

  /** Props passed down to the internal input element */
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>;

  /** Visual appearance of the dropzone @default 'outline' */
  appearance?: DropzoneAppearance;

  /** Border radius of the dropzone */
  borderRadius?: string;

  /** Accessible label for the dropzone */
  'aria-label'?: string;

  /** Children to render inside the dropzone */
  children?: React.ReactNode;
}

/**
 * Props for the DropzoneFullScreen component
 */
export interface IDropzoneFullScreenProps extends Omit<IDropzoneProps, 'activateOnClick'> {
  /** Whether the full-screen dropzone is active @default true */
  active?: boolean;

  /** Z-index of the full-screen overlay @default 9999 */
  zIndex?: React.CSSProperties['zIndex'];
}

// Re-export react-dropzone types for convenience
export type { Accept, FileError, FileRejection, FileWithPath, DropEvent };

/**
 * Props for the DropzoneAccept, DropzoneReject, and DropzoneIdle sub-components
 */
export interface IDropzoneStatusProps {
  children: React.ReactNode;
}
