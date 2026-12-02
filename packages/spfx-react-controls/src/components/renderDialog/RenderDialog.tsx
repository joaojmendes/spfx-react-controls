import * as React from 'react';

import {
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
  makeStyles,
  mergeClasses,
  tokens,
} from '@fluentui/react-components';

export interface IRenderDialogProps {
  isOpen: boolean;
  dialogTitle?: string | React.ReactNode;
  dialogActions?: JSX.Element;
  onDismiss?: (open?: boolean) => void;
  minWidth?: number | string;
  maxWidth?: number | string;
  className?: string;
  minHeight?: number | string;
  maxHeight?: number | string;
  children: React.ReactNode;
}

const DEFAULT_MIN_WIDTH = 200;

const useStyles = makeStyles({
  dialog: {
    display: 'flex',
    flexDirection: 'column',
    maxHeight: `calc(100dvh - (${tokens.spacingVerticalXXL} * 2))`,
    overflow: 'hidden',
  },
  dialogBody: {
    minHeight: 0,
  },
});

export const RenderDialog: React.FunctionComponent<IRenderDialogProps> = (
  props: React.PropsWithChildren<IRenderDialogProps>
) => {
  const {
    isOpen,
    dialogTitle,
    dialogActions,
    children,
    maxWidth,
    className,
    minHeight,
    minWidth,
    maxHeight,
    onDismiss,
  } = props;
  const styles = useStyles();
  if (!isOpen) return <></>;
  return (
    <Dialog
      open={isOpen}
      modalType="modal"
      onOpenChange={(_event, data) => {
        if (!data.open) onDismiss?.(data.open);
      }}
    >
      <DialogSurface
        className={mergeClasses(styles.dialog, className)}
        style={{
          maxWidth: maxWidth ?? 600,
          minWidth: minWidth ?? DEFAULT_MIN_WIDTH,
          ...(minHeight ? { minHeight } : {}),
          ...(maxHeight ? { maxHeight } : {}),
        }}
      >
        <DialogBody className={styles.dialogBody}>
          <DialogTitle>{dialogTitle}</DialogTitle>
          <DialogContent>{children}</DialogContent>
          <DialogActions fluid position="end">
            {dialogActions}
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};
