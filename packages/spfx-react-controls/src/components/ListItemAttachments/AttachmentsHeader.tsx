import * as React from "react";
import { Badge, Button, Tooltip } from "@fluentui/react-components";
import { ArrowUploadRegular, DocumentAddRegular } from "@fluentui/react-icons";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { formatTemplate } from "./listItemAttachmentsUtils";
import type { ListItemAttachmentsStyles } from "./useListItemAttachmentsStyles";

export interface IAttachmentsHeaderProps {
  title: string;
  count: number;
  countLabel: string;
  addLabel: string;
  uploadPendingLabel: string;
  hasPendingFiles: boolean;
  disabled: boolean;
  styles: ListItemAttachmentsStyles;
  onAdd: () => void;
  onUploadPending: () => void;
}

/** Title bar with the attachment count and the upload actions. */
export const AttachmentsHeader: React.FC<IAttachmentsHeaderProps> = ({
  title,
  count,
  countLabel,
  addLabel,
  uploadPendingLabel,
  hasPendingFiles,
  disabled,
  styles,
  onAdd,
  onUploadPending,
}) => (
  <Stack
    direction="horizontal"
    alignItems="center"
    justifyContent="space-between"
    gap="s"
    className={styles.header}
  >
    <Stack
      direction="horizontal"
      alignItems="center"
      gap="xs"
      className={styles.headerText}
    >
      <DocumentAddRegular />
      <TypographyControl>{title}</TypographyControl>
      {count > 0 && (
        <Badge
          className={styles.countBadge}
          appearance="tint"
          size="small"
          color="brand"
        >
          {formatTemplate(countLabel, count)}
        </Badge>
      )}
    </Stack>
    <Stack
      direction="horizontal"
      alignItems="center"
      gap="xs"
      className={styles.headerActions}
    >
      {hasPendingFiles && (
        <Tooltip content={uploadPendingLabel} relationship="label">
          <Button
            appearance="transparent"
            size="medium"
            icon={<ArrowUploadRegular />}
            disabled={disabled}
            onClick={onUploadPending}
          >
            {uploadPendingLabel}
          </Button>
        </Tooltip>
      )}
      <Button
        appearance="transparent"
        size="medium"
        icon={<ArrowUploadRegular />}
        disabled={disabled}
        onClick={onAdd}
      >
        {addLabel}
      </Button>
    </Stack>
  </Stack>
);

AttachmentsHeader.displayName = "AttachmentsHeader";
