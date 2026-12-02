import * as React from 'react';
import {
  Button,
  Dialog,
  DialogSurface,
  mergeClasses,
  Spinner,
} from '@fluentui/react-components';
import { useSPFxContext } from '../../spfx/useSPFxContext';
import { useSPFilePicker } from './useSPFilePicker';
import { useSPFilePickerStyles } from './useSPFilePickerStyles';
import type { ISPFilePickerProps } from './ISPFilePickerProps';
import { useSPFilePickerStrings } from '../../localization';

const DEFAULT_WIDTH = 1080;
const DEFAULT_HEIGHT = 680;

/**
 * Ready-to-use SharePoint / OneDrive File Picker (SDK v8) control.
 *
 * Renders a trigger button that opens the Microsoft-hosted file picker inside a
 * modal dialog (iframe) or a popup window, and returns the selected items via
 * `onPicked`. Tokens are resolved through SPFx's `AadTokenProviderFactory` or
 * an explicit `getToken` override.
 *
 * @example
 * ```tsx
 * <SPFilePicker
 *   selectionMode="multiple"
 *   fileTypes={['docx', 'pdf']}
 *   onPicked={(items) => setFiles(items)}
 * />
 * ```
 */
export const SPFilePicker: React.FunctionComponent<ISPFilePickerProps> = (props) => {
  const {
    baseUrl,
    entry,
    selectionMode = 'single',
    itemsMode = 'files',
    fileTypes,
    locale,
    authMode,
    app,
    scenario,
    raw,
    target = 'iframe',
    getToken,
    onPicked,
    onCancel,
    onError,
    trigger,
    buttonText,
    dialogTitle,
    disabled = false,
    dialogWidth = DEFAULT_WIDTH,
    dialogHeight = DEFAULT_HEIGHT,
    className,
  } = props;

  const context = useSPFxContext();
  const strings = useSPFilePickerStrings();
  const resolvedButtonText = buttonText ?? strings.selectFromSharePoint;
  const resolvedDialogTitle = dialogTitle ?? strings.selectFile;
  const resolvedBaseUrl = baseUrl ?? context?.pageContext.web.absoluteUrl ?? '';
  const styles = useSPFilePickerStyles(dialogHeight);

  const { isOpen, isLoading, iframeRef, open, close, markLoaded } = useSPFilePicker({
    baseUrl: resolvedBaseUrl,
    entry,
    selectionMode,
    itemsMode,
    fileTypes,
    locale,
    authMode,
    app,
    scenario,
    raw,
    target,
    getToken,
    onPicked,
    onCancel,
    onError,
  });

  const renderTrigger = (): React.ReactNode => {
    if (trigger) {
      const triggerOnClick = trigger.props.onClick;

      return React.cloneElement(trigger, {
        'aria-disabled': disabled || undefined,
        className: mergeClasses(trigger.props.className, className),
        onClick: (event: React.MouseEvent<HTMLElement>): void => {
          if (disabled) {
            event.preventDefault();
            return;
          }

          triggerOnClick?.(event);
          if (!event.defaultPrevented) {
            open();
          }
        },
      });
    }
    return (
      <Button
        className={className}
        appearance="primary"
        disabled={disabled || !resolvedBaseUrl}
        onClick={open}
      >
        {resolvedButtonText}
      </Button>
    );
  };

  return (
    <>
      {renderTrigger()}

      {target === 'iframe' && (
        <Dialog
          open={isOpen}
          modalType="modal"
          onOpenChange={(_event, data) => {
            if (!data.open) {
              onCancel?.();
              close();
            }
          }}
        >
          <DialogSurface
            className={styles.dialogSurface}
            style={{ maxWidth: dialogWidth, width: dialogWidth }}
          >
            <div className={styles.iframeWrapper}>
              {isLoading && (
                <div className={styles.spinnerOverlay}>
                  <Spinner size="large" />
                </div>
              )}
              {isOpen && (
                <iframe
                  ref={iframeRef}
                  className={styles.iframe}
                  title={resolvedDialogTitle}
                  onLoad={markLoaded}
                />
              )}
            </div>
          </DialogSurface>
        </Dialog>
      )}
    </>
  );
};

SPFilePicker.displayName = 'SPFilePicker';
