import * as React from "react";

import {
  Button,
  Toast,
  ToastBody,
  ToastFooter,
  ToastTitle,
  Toaster,
  useToastController,
} from "@fluentui/react-components";

import { IToastContent } from "../models/IToastContent";
import { IToastOptions } from "../models/IToastOptions";
import type { IAppToasterConfig, IUseAppToastReturn } from "../models/IUseAppToast";

export type { IAppToasterConfig, IUseAppToastReturn } from "../models/IUseAppToast";

/**
 * Consolidated toast hook that provides both toast functionality and the ToasterProvider component.
 * This follows React best practices by consolidating all toast-related logic in one place.
 * 
 * @param config - Optional configuration for toast positioning and behavior
 * @returns Object containing toast methods and the ToasterProvider component
 * 
 * @example
 * ```tsx
 * const { showSuccessToast, showErrorToast, ToasterProvider } = useAppToast({ 
 *   position: "top-end" 
 * });
 * 
 * // In your component JSX:
 * return (
 *   <div>
 *     <YourContent />
 *     <ToasterProvider />
 *   </div>
 * );
 * ```
 */
export const toasterId = "app-toaster";

export const useAppToast = (config?: IAppToasterConfig): IUseAppToastReturn => {
  const effectiveToasterId = config?.toasterId ?? toasterId;
  const { dispatchToast, dismissToast, dismissAllToasts, playToast, pauseToast } = useToastController(effectiveToasterId);
  const toastRefs = React.useRef<Map<string, string>>(new Map());

  const showToast = React.useCallback(
    (content: IToastContent, options: IToastOptions = {}): string => {
      const {
        intent = "info",
        appearance,
        timeout = 3000,
        pauseOnHover = true,
        pauseOnWindowBlur = true,
        priority = 0,
        politeness = "polite",
      } = options;

      const toastId = Math.random().toString(36).substring(2, 9);
      
      dispatchToast(
        <Toast appearance={appearance}>
          <ToastTitle>
            {content.icon && <span>{content.icon}</span>}
            {content.title}
          </ToastTitle>
          {(content.body || content.subtitle) && (
            <ToastBody subtitle={typeof content.subtitle === 'string' ? content.subtitle : undefined}>
              {content.media && <div>{content.media}</div>}
              {content.body}
            </ToastBody>
          )}
          {content.actions && content.actions.length > 0 && (
            <ToastFooter>
              {content.actions.map((action, index) => (
                <Button
                  key={index}
                  onClick={() => {
                    action.onClick();
                    dismissToast(toastId);
                  }}
                  appearance={action.appearance || "subtle"}
                  disabled={action.disabled}
                  size="small"
                >
                  {action.label}
                </Button>
              ))}
            </ToastFooter>
          )}
        </Toast>,
        {
          intent,
          timeout,
          pauseOnHover,
          pauseOnWindowBlur,
          priority,
          politeness,
        }
      );

      toastRefs.current.set(toastId, toastId);
      return toastId;
    },
    [dispatchToast, dismissToast]
  );

  const showSuccessToast = React.useCallback(
    (title: string | React.ReactNode, body?: string | React.ReactNode, options?: Omit<IToastOptions, 'intent'>): string => {
      return showToast({ title, body }, { ...options, intent: "success" });
    },
    [showToast]
  );

  const showErrorToast = React.useCallback(
    (title: string | React.ReactNode, body?: string | React.ReactNode, options?: Omit<IToastOptions, 'intent'>): string => {
      return showToast({ title, body }, { ...options, intent: "error" });
    },
    [showToast]
  );

  const showWarningToast = React.useCallback(
    (title: string | React.ReactNode, body?: string | React.ReactNode, options?: Omit<IToastOptions, 'intent'>): string => {
      return showToast({ title, body }, { ...options, intent: "warning" });
    },
    [showToast]
  );

  const showInfoToast = React.useCallback(
    (title: string | React.ReactNode, body?: string | React.ReactNode, options?: Omit<IToastOptions, 'intent'>): string => {
      return showToast({ title, body }, { ...options, intent: "info" });
    },
    [showToast]
  );

  const handleDismissToast = React.useCallback(
    (toastId: string): void => {
      dismissToast(toastId);
      toastRefs.current.delete(toastId);
    },
    [dismissToast]
  );

  const handleDismissAllToasts = React.useCallback(
    (): void => {
      dismissAllToasts();
      toastRefs.current.clear();
    },
    [dismissAllToasts]
  );

  const handleUpdateToast = React.useCallback(
    (toastId: string, content: Partial<IToastContent>, options?: Partial<IToastOptions>): void => {
      // For updateToast, we'll dismiss the old one and create a new one
      handleDismissToast(toastId);
      const updatedContent: IToastContent = {
        title: content.title || "Updated Toast",
        ...content,
      };
      const newToastId = showToast(updatedContent, options);
      toastRefs.current.set(toastId, newToastId);
    },
    [handleDismissToast, showToast]
  );

  const handlePlayToast = React.useCallback(
    (toastId: string): void => {
      if (playToast) {
        playToast(toastId);
      }
    },
    [playToast]
  );

  const handlePauseToast = React.useCallback(
    (toastId: string): void => {
      if (pauseToast) {
        pauseToast(toastId);
      }
    },
    [pauseToast]
  );

  const _position = config?.position ?? "top-end";
  const _dir = config?.dir ?? "ltr";
  const _pauseOnHover = config?.pauseOnHover ?? true;
  const _pauseOnWindowBlur = config?.pauseOnWindowBlur ?? true;

  const ToasterProvider: React.ComponentType = React.useMemo(() => {
    const tid = effectiveToasterId;
    const pos = _position;
    const d = _dir;
    const poh = _pauseOnHover;
    const powb = _pauseOnWindowBlur;

    return () => (
      <Toaster
        toasterId={tid}
        position={pos}
        dir={d}
        pauseOnHover={poh}
        pauseOnWindowBlur={powb}
      />
    );
  }, [effectiveToasterId, _position, _dir, _pauseOnHover, _pauseOnWindowBlur]);

  return {
    showToast,
    showSuccessToast,
    showErrorToast,
    showWarningToast,
    showInfoToast,
    dismissToast: handleDismissToast,
    dismissAllToasts: handleDismissAllToasts,
    updateToast: handleUpdateToast,
    playToast: handlePlayToast,
    pauseToast: handlePauseToast,
    ToasterProvider,
  };
};
