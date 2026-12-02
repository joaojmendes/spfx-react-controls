import * as React from 'react';
import { Grid } from '../Grid';
import type { IListItemAttachmentFile } from './IListItemAttachmentsProps';
import { AttachmentTile } from './AttachmentTile';
import type { ListItemAttachmentsStyles } from './useListItemAttachmentsStyles';

export interface IAttachmentTilesProps {
  files: IListItemAttachmentFile[];
  /** Number of leading entries in `files` that are already saved on the server. */
  savedCount: number;
  disabled: boolean;
  styles: ListItemAttachmentsStyles;
  getIconUrl: (fileName: string) => string;
  /** Resolves the absolute thumbnail URL for image attachments. */
  getPreviewUrl: (file: IListItemAttachmentFile) => string | undefined;
  pendingLabel: string;
  openLabel: string;
  downloadLabel: string;
  deleteLabel: string;
  onOpen: (file: IListItemAttachmentFile) => void;
  onDownload: (file: IListItemAttachmentFile) => void;
  onDelete: (file: IListItemAttachmentFile) => void;
}

/** Grid of thumbnail cards used by {@link AttachmentsDisplayMode.Tiles}. */
export const AttachmentTiles: React.FC<IAttachmentTilesProps> = ({
  files,
  savedCount,
  disabled,
  styles,
  getIconUrl,
  getPreviewUrl,
  pendingLabel,
  openLabel,
  downloadLabel,
  deleteLabel,
  onOpen,
  onDownload,
  onDelete,
}) => (
  <Grid className={styles.tiles} minItemWidth={148} horizontalSpacing="m" verticalSpacing="m">
    {files.map((file, index) => (
      <AttachmentTile
        key={`${file.FileName}-${index}`}
        file={file}
        isPending={index >= savedCount}
        disabled={disabled}
        styles={styles}
        iconUrl={getIconUrl(file.FileName)}
        previewUrl={getPreviewUrl(file)}
        pendingLabel={pendingLabel}
        openLabel={openLabel}
        downloadLabel={downloadLabel}
        deleteLabel={deleteLabel}
        onOpen={onOpen}
        onDownload={onDownload}
        onDelete={onDelete}
      />
    ))}
  </Grid>
);

AttachmentTiles.displayName = 'AttachmentTiles';
