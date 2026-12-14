import * as React from "react";
import { Badge } from "@fluentui/react-components";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import type { IListItemAttachmentFile } from "./IListItemAttachmentsProps";
import { AttachmentActions } from "./AttachmentActions";
import {
  formatDate,
  formatFileSize,
  getAttachmentKey,
} from "./listItemAttachmentsUtils";
import type { ListItemAttachmentsStyles } from "./useListItemAttachmentsStyles";

export interface IAttachmentRowProps {
  file: IListItemAttachmentFile;
  isPending: boolean;
  isCompact: boolean;
  disabled: boolean;
  styles: ListItemAttachmentsStyles;
  iconUrl: string;
  pendingLabel: string;
  openLabel: string;
  downloadLabel: string;
  deleteLabel: string;
  onOpen: (file: IListItemAttachmentFile) => void;
  onDownload: (file: IListItemAttachmentFile) => void;
  onDelete: (file: IListItemAttachmentFile) => void;
}

/** Row used by the `DetailsList` and `DetailsListCompact` display modes. */
export const AttachmentRow: React.FC<IAttachmentRowProps> = ({
  file,
  isPending,
  isCompact,
  disabled,
  styles,
  iconUrl,
  pendingLabel,
  openLabel,
  downloadLabel,
  deleteLabel,
  onOpen,
  onDownload,
  onDelete,
}) => (
  <Stack
    key={getAttachmentKey(file, isPending)}
    direction="horizontal"
    alignItems="center"
    gap="s"
    padding="s"
    className={[styles.listRow, isCompact ? styles.listRowCompact : ""]
      .filter(Boolean)
      .join(" ")}
  >
    <Stack
      direction="horizontal"
      alignItems="center"
      gap="s"
      className={styles.listCellIcon}
    >
      <img
        className={styles.listIcon}
        src={iconUrl}
        alt=""
        aria-hidden="true"
      />
      <Stack title={file.FileName} className={styles.listCellName}>
        <TypographyControl truncate>{file.FileName}</TypographyControl>
      </Stack>
      {isPending && (
        <Badge appearance="tint" color="warning" size="small">
          {pendingLabel}
        </Badge>
      )}
    </Stack>
    <TypographyControl className={styles.listCellMeta} truncate>
      {formatFileSize(file.Length)}
    </TypographyControl>
    <TypographyControl className={styles.listCellMeta} truncate>
      {formatDate(file.TimeLastModified)}
    </TypographyControl>
    <Stack
      direction="horizontal"
      alignItems="center"
      justifyContent="flex-end"
      gap="xs"
      className={styles.listCellActions}
    >
      <AttachmentActions
        file={file}
        isPending={isPending}
        disabled={disabled}
        openLabel={openLabel}
        downloadLabel={downloadLabel}
        deleteLabel={deleteLabel}
        onOpen={onOpen}
        onDownload={onDownload}
        onDelete={onDelete}
      />
    </Stack>
  </Stack>
);

AttachmentRow.displayName = "AttachmentRow";
