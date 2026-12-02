import type * as React from 'react';
import type { IToastContent } from './IToastContent';
import type { IToastOptions } from './IToastOptions';

export interface IAppToasterConfig {
  /** Custom toaster element ID. Defaults to `'app-toaster'`. */
  toasterId?: string;
  /** Screen position for all toasts. Defaults to `'bottom-end'`. */
  position?: 'top-start' | 'top' | 'top-end' | 'bottom-start' | 'bottom' | 'bottom-end';
  /** Text direction for the toaster container. */
  dir?: 'ltr' | 'rtl';
  /** Pause the toast auto-dismiss countdown while the cursor is hovered over it. */
  pauseOnHover?: boolean;
  /** Pause the toast auto-dismiss countdown while the browser window loses focus. */
  pauseOnWindowBlur?: boolean;
}

export interface IUseAppToastReturn {
  /**
   * Show a fully customised toast and return its generated ID.
   * @param content - Toast content (title, body, actions, media, etc.).
   * @param options - Optional display options (intent, timeout, position…).
   */
  showToast: (content: IToastContent, options?: IToastOptions) => string;
  /**
   * Show a success toast and return its ID.
   * @param title - Primary toast heading.
   * @param body - Optional secondary text.
   * @param options - Display options (excluding `intent`).
   */
  showSuccessToast: (title: string | React.ReactNode, body?: string | React.ReactNode, options?: Omit<IToastOptions, 'intent'>) => string;
  /**
   * Show an error toast and return its ID.
   * @param title - Primary toast heading.
   * @param body - Optional secondary text.
   * @param options - Display options (excluding `intent`).
   */
  showErrorToast: (title: string | React.ReactNode, body?: string | React.ReactNode, options?: Omit<IToastOptions, 'intent'>) => string;
  /**
   * Show a warning toast and return its ID.
   * @param title - Primary toast heading.
   * @param body - Optional secondary text.
   * @param options - Display options (excluding `intent`).
   */
  showWarningToast: (title: string | React.ReactNode, body?: string | React.ReactNode, options?: Omit<IToastOptions, 'intent'>) => string;
  /**
   * Show an informational toast and return its ID.
   * @param title - Primary toast heading.
   * @param body - Optional secondary text.
   * @param options - Display options (excluding `intent`).
   */
  showInfoToast: (title: string | React.ReactNode, body?: string | React.ReactNode, options?: Omit<IToastOptions, 'intent'>) => string;
  /**
   * Dismiss a specific toast by its ID.
   * @param toastId - The ID returned by `showToast` (or one of its shorthand variants).
   */
  dismissToast: (toastId: string) => void;
  /** Dismiss all currently visible toasts. */
  dismissAllToasts: () => void;
  /**
   * Update the content or options of an already-visible toast.
   * @param toastId - The ID of the toast to update.
   * @param content - Partial content overrides.
   * @param options - Partial display-option overrides.
   */
  updateToast: (toastId: string, content: Partial<IToastContent>, options?: Partial<IToastOptions>) => void;
  /**
   * Resume the auto-dismiss countdown of a paused toast.
   * @param toastId - The ID of the toast to resume.
   */
  playToast: (toastId: string) => void;
  /**
   * Pause the auto-dismiss countdown of a visible toast.
   * @param toastId - The ID of the toast to pause.
   */
  pauseToast: (toastId: string) => void;
  /**
   * Mount this component once in your application tree to enable toast rendering.
   * Typically placed near the root of your app alongside `FluentProvider`.
   */
  ToasterProvider: React.ComponentType;
}
