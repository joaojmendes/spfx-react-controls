import * as React from 'react';
import { Button, Tooltip } from '@fluentui/react-components';
import {
  ArrowDownloadRegular,
  DeleteRegular,
  EyeRegular,
} from '@fluentui/react-icons';
import type { IListItemAttachmentFile } from './IListItemAttachmentsProps';

export interface IAttachmentActionsProps {
  file: IListItemAttachmentFile;
  /** Hides the open and download actions for files that are not uploaded yet. */
  isPending: boolean;
  disabled: boolean;
  openLabel: string;
  downloadLabel: string;
  deleteLabel: string;
  onOpen: (file: IListItemAttachmentFile) => void;
  onDownload: (file: IListItemAttachmentFile) => void;
  onDelete: (file: IListItemAttachmentFile) => void;
}

/** Open, download and delete actions shared by the tile and row layouts. */
export const AttachmentActions: React.FC<IAttachmentActionsProps> = ({
  file,
  isPending,
  disabled,
  openLabel,
  downloadLabel,
  deleteLabel,
  onOpen,
  onDownload,
  onDelete,
}) => (
  <>
    {!isPending && (
      <>
        <Tooltip content={openLabel} relationship="label">
          <Button
            appearance="subtle"
            size="medium"
            shape="circular"
            icon={<EyeRegular />}
            aria-label={openLabel}
            onClick={() => onOpen(file)}
          />
        </Tooltip>
        <Tooltip content={downloadLabel} relationship="label">
          <Button
            appearance="subtle"
            size="medium"
            shape="circular"
            icon={<ArrowDownloadRegular />}
            aria-label={downloadLabel}
            onClick={() => onDownload(file)}
          />
        </Tooltip>
      </>
    )}
    <Tooltip content={deleteLabel} relationship="label">
      <Button
        appearance="subtle"
        size="medium"
        shape="circular"
        icon={<DeleteRegular />}
        aria-label={deleteLabel}
        disabled={disabled}
        onClick={() => onDelete(file)}
      />
    </Tooltip>
  </>
);

AttachmentActions.displayName = 'AttachmentActions';
