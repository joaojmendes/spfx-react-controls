import * as React from "react";
import { Badge } from "@fluentui/react-components";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import type { IListItemAttachmentFile } from "./IListItemAttachmentsProps";
import { AttachmentActions } from "./AttachmentActions";
import { formatFileSize, getAttachmentKey } from "./listItemAttachmentsUtils";
import type { ListItemAttachmentsStyles } from "./useListItemAttachmentsStyles";

export interface IAttachmentTileProps {
  file: IListItemAttachmentFile;
  isPending: boolean;
  disabled: boolean;
  styles: ListItemAttachmentsStyles;
  iconUrl: string;
  /** Absolute URL of the image thumbnail, when the attachment is an image. */
  previewUrl?: string;
  pendingLabel: string;
  openLabel: string;
  downloadLabel: string;
  deleteLabel: string;
  onOpen: (file: IListItemAttachmentFile) => void;
  onDownload: (file: IListItemAttachmentFile) => void;
  onDelete: (file: IListItemAttachmentFile) => void;
}

/** Thumbnail card used by {@link AttachmentsDisplayMode.Tiles}. */
export const AttachmentTile: React.FC<IAttachmentTileProps> = ({
  file,
  isPending,
  disabled,
  styles,
  iconUrl,
  previewUrl,
  pendingLabel,
  openLabel,
  downloadLabel,
  deleteLabel,
  onOpen,
  onDownload,
  onDelete,
}) => (
  <Stack key={getAttachmentKey(file, isPending)} className={styles.tile}>
    <Stack
      className={styles.tilePreview}
      alignItems="center"
      justifyContent="center"
    >
      {previewUrl ? (
        <img
          className={styles.tileThumbnail}
          src={previewUrl}
          alt=""
          aria-hidden="true"
          loading="lazy"
        />
      ) : (
        <img
          className={styles.tileIcon}
          src={iconUrl}
          alt=""
          aria-hidden="true"
        />
      )}
      <Stack
        direction="horizontal"
        alignItems="center"
        justifyContent="center"
        gap="xs"
        className={`${styles.tileOverlay} lia-tile-overlay`}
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
    <Stack gap="xs" padding="s" className={styles.tileBody}>
      <Stack title={file.FileName} className={styles.tileName}>
        <TypographyControl truncate>{file.FileName}</TypographyControl>
      </Stack>
      <Stack direction="horizontal" alignItems="center" gap="xs">
        <TypographyControl fontSize="xs" color="inherit">
          {formatFileSize(file.Length)}
        </TypographyControl>
        {isPending && (
          <Badge appearance="tint" color="warning" size="small">
            {pendingLabel}
          </Badge>
        )}
      </Stack>
    </Stack>
  </Stack>
);

AttachmentTile.displayName = "AttachmentTile";
