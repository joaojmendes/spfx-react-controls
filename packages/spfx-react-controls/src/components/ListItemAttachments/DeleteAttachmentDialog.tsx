import * as React from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogBody,
  DialogContent,
  DialogSurface,
  DialogTitle,
} from '@fluentui/react-components';
import type { IListItemAttachmentFile } from './IListItemAttachmentsProps';
import { formatTemplate } from './listItemAttachmentsUtils';

export interface IDeleteAttachmentDialogProps {
  file?: IListItemAttachmentFile;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Confirmation dialog shown before an attachment is recycled. */
export const DeleteAttachmentDialog: React.FC<IDeleteAttachmentDialogProps> = ({
  file,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}) => (
  <Dialog
    open={Boolean(file)}
    onOpenChange={(_event, data) => {
      if (!data.open) {
        onCancel();
      }
    }}
  >
    <DialogSurface>
      <DialogBody>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          {formatTemplate(message, file?.FileName ?? '')}
        </DialogContent>
        <DialogActions>
          <Button appearance="secondary" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button appearance="primary" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </DialogActions>
      </DialogBody>
    </DialogSurface>
  </Dialog>
);

DeleteAttachmentDialog.displayName = 'DeleteAttachmentDialog';
