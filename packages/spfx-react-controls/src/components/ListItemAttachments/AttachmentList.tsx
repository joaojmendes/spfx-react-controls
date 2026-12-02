import * as React from 'react';
import { Stack } from '../stack';
import { TypographyControl } from '../typographyControl';
import type { IListItemAttachmentFile } from './IListItemAttachmentsProps';
import { AttachmentRow } from './AttachmentRow';
import type { ListItemAttachmentsStyles } from './useListItemAttachmentsStyles';

export interface IAttachmentListProps {
  files: IListItemAttachmentFile[];
  /** Number of leading entries in `files` that are already saved on the server. */
  savedCount: number;
  isCompact: boolean;
  disabled: boolean;
  styles: ListItemAttachmentsStyles;
  getIconUrl: (fileName: string) => string;
  nameColumnLabel: string;
  sizeColumnLabel: string;
  modifiedColumnLabel: string;
  pendingLabel: string;
  openLabel: string;
  downloadLabel: string;
  deleteLabel: string;
  onOpen: (file: IListItemAttachmentFile) => void;
  onDownload: (file: IListItemAttachmentFile) => void;
  onDelete: (file: IListItemAttachmentFile) => void;
}

/** Table layout shared by the `DetailsList` and `DetailsListCompact` modes. */
export const AttachmentList: React.FC<IAttachmentListProps> = ({
  files,
  savedCount,
  isCompact,
  disabled,
  styles,
  getIconUrl,
  nameColumnLabel,
  sizeColumnLabel,
  modifiedColumnLabel,
  pendingLabel,
  openLabel,
  downloadLabel,
  deleteLabel,
  onOpen,
  onDownload,
  onDelete,
}) => (
  <Stack className={styles.list}>
    <Stack
      direction="horizontal"
      alignItems="center"
      gap="s"
      padding="s"
      className={styles.listHeader}
    >
      <TypographyControl fontWeight="semibold" color="inherit">
        {nameColumnLabel}
      </TypographyControl>
      <TypographyControl fontWeight="semibold" color="inherit">
        {sizeColumnLabel}
      </TypographyControl>
      <TypographyControl fontWeight="semibold" color="inherit">
        {modifiedColumnLabel}
      </TypographyControl>
      <span aria-hidden="true" />
    </Stack>
    {files.map((file, index) => (
      <AttachmentRow
        key={`${file.FileName}-${index}`}
        file={file}
        isPending={index >= savedCount}
        isCompact={isCompact}
        disabled={disabled}
        styles={styles}
        iconUrl={getIconUrl(file.FileName)}
        pendingLabel={pendingLabel}
        openLabel={openLabel}
        downloadLabel={downloadLabel}
        deleteLabel={deleteLabel}
        onOpen={onOpen}
        onDownload={onDownload}
        onDelete={onDelete}
      />
    ))}
  </Stack>
);

AttachmentList.displayName = 'AttachmentList';
