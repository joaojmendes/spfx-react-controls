import * as React from "react";
import {
  Button,
  MessageBar,
  MessageBarBody,
  MessageBarTitle,
  Spinner,
} from "@fluentui/react-components";
import { DismissRegular } from "@fluentui/react-icons";
import { useFileTypeIcons } from "../../hooks/useFileTypeIcons";
import { useListItemAttachmentsStrings } from "../../hooks/useLocalizationStrings";
import { Stack } from "../Stack";
import {
  AttachmentsDisplayMode,
  type IListItemAttachmentFile,
  type IListItemAttachmentsHandle,
  type IListItemAttachmentsProps,
  type IListItemAttachmentsStrings,
} from "./IListItemAttachmentsProps";
import { AttachmentsDropOverlay } from "./AttachmentsDropOverlay";
import { AttachmentsHeader } from "./AttachmentsHeader";
import { AttachmentsPlaceholder } from "./AttachmentsPlaceholder";
import { AttachmentList } from "./AttachmentList";
import { AttachmentTiles } from "./AttachmentTiles";
import { DeleteAttachmentDialog } from "./DeleteAttachmentDialog";
import {
  getAttachmentPreviewUrl,
  toPendingAttachment,
} from "./listItemAttachmentsUtils";
import { useAttachmentFileActions } from "./useAttachmentFileActions";
import { useFileDrop } from "./useFileDrop";
import { useListItemAttachments } from "./useListItemAttachments";
import { useListItemAttachmentsStyles } from "./useListItemAttachmentsStyles";

const DEFAULT_MAX_FILE_SIZE = 250 * 1024 * 1024;

/**
 * Lists, uploads and removes the attachments of a SharePoint list item.
 *
 * Built with Fluent UI 9 and the SPFx REST API, so it works in SharePoint,
 * Microsoft Teams and Outlook without extra permissions.
 *
 * @example
 * ```tsx
 * <ListItemAttachments
 *   listId="b1f2…"
 *   itemId={42}
 *   displayMode={AttachmentsDisplayMode.Tiles}
 * />
 * ```
 */
export const ListItemAttachments = React.forwardRef<
  IListItemAttachmentsHandle,
  IListItemAttachmentsProps
>((props, ref) => {
  const {
    context,
    listId,
    itemId,
    webUrl,
    label,
    description,
    displayMode = AttachmentsDisplayMode.Tiles,
    disabled = false,
    openAttachmentsInNewWindow = false,
    maxFileSize = DEFAULT_MAX_FILE_SIZE,
    maxAttachments,
    onAttachmentChange,
    onError,
    strings: stringOverrides,
    className,
    style,
  } = props;

  const styles = useListItemAttachmentsStyles();
  const libraryStrings = useListItemAttachmentsStrings();
  const strings: IListItemAttachmentsStrings = React.useMemo(
    () => ({ ...libraryStrings, ...stringOverrides }),
    [libraryStrings, stringOverrides],
  );
  const { getFileTypeIcon } = useFileTypeIcons();

  const resolvedWebUrl = React.useMemo(
    () => webUrl ?? context?.pageContext?.web?.absoluteUrl ?? "",
    [webUrl, context],
  );

  const getPreviewUrl = React.useCallback(
    (file: IListItemAttachmentFile): string | undefined =>
      getAttachmentPreviewUrl(file, resolvedWebUrl),
    [resolvedWebUrl],
  );

  const {
    files,
    pendingFiles,
    isLoading,
    isBusy,
    error,
    reload,
    addFiles,
    deleteFile,
    uploadPending,
    clearError,
  } = useListItemAttachments({
    context,
    listId,
    itemId,
    webUrl,
    maxFileSize,
    maxAttachments,
    onAttachmentChange,
    onError,
  });

  const inputRef = React.useRef<HTMLInputElement>(null);
  const [pendingDelete, setPendingDelete] = React.useState<
    IListItemAttachmentFile | undefined
  >();

  React.useImperativeHandle(
    ref,
    () => ({
      uploadAttachments: async (targetItemId: number) => {
        await uploadPending(targetItemId);
        await reload();
      },
      refresh: reload,
    }),
    [uploadPending, reload],
  );

  const isCompact = displayMode === AttachmentsDisplayMode.DetailsListCompact;
  const isListMode = displayMode !== AttachmentsDisplayMode.Tiles;
  const isInteractionDisabled = disabled || isBusy;

  const { openFile, downloadFile } = useAttachmentFileActions({
    openInNewWindow: openAttachmentsInNewWindow,
  });

  const handlePick = React.useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleInputChange = React.useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const picked = Array.from(event.target.files ?? []);
      event.target.value = "";
      if (picked.length) {
        await addFiles(picked);
      }
    },
    [addFiles],
  );

  const { isDragOver, ...dropHandlers } = useFileDrop({
    onFiles: addFiles,
    disabled: isInteractionDisabled,
  });

  const confirmDelete = React.useCallback(async () => {
    const target = pendingDelete;
    setPendingDelete(undefined);
    if (target) {
      await deleteFile(target);
    }
  }, [pendingDelete, deleteFile]);

  const cancelDelete = React.useCallback(() => setPendingDelete(undefined), []);

  const allFiles = React.useMemo<IListItemAttachmentFile[]>(
    () => [...files, ...pendingFiles.map(toPendingAttachment)],
    [files, pendingFiles],
  );

  const totalCount = allFiles.length;
  const isEmpty = totalCount === 0;

  const renderBody = (): React.ReactNode => {
    if (isLoading) {
      return (
        <Stack alignItems="center" justifyContent="center" padding="l">
          <Spinner size="small" label={strings.loading} />
        </Stack>
      );
    }

    if (isEmpty) {
      return (
        <AttachmentsPlaceholder
          title={label ?? strings.placeholderTitle}
          description={description ?? strings.placeholderDescription}
          buttonLabel={strings.placeholderButton}
          disabled={isInteractionDisabled}
          styles={styles}
          onPick={handlePick}
        />
      );
    }

    const sharedProps = {
      files: allFiles,
      savedCount: files.length,
      disabled: isInteractionDisabled,
      styles,
      getIconUrl: getFileTypeIcon,
      getPreviewUrl,
      pendingLabel: strings.pending,
      openLabel: strings.openAttachment,
      downloadLabel: strings.downloadAttachment,
      deleteLabel: strings.deleteAttachment,
      onOpen: openFile,
      onDownload: downloadFile,
      onDelete: setPendingDelete,
    };

    return isListMode ? (
      <AttachmentList
        {...sharedProps}
        isCompact={isCompact}
        nameColumnLabel={strings.nameColumn}
        sizeColumnLabel={strings.sizeColumn}
        modifiedColumnLabel={strings.modifiedColumn}
      />
    ) : (
      <AttachmentTiles {...sharedProps} />
    );
  };

  return (
    <Stack
      gap="s"
      className={[styles.root, className].filter(Boolean).join(" ")}
      style={style}
    >
      <AttachmentsHeader
        title={label ?? strings.attachmentsLabel}
        count={totalCount}
        countLabel={strings.attachmentCount}
        addLabel={strings.addAttachment}
        uploadPendingLabel={strings.uploadPending}
        hasPendingFiles={pendingFiles.length > 0 && Boolean(itemId)}
        disabled={isInteractionDisabled}
        styles={styles}
        onAdd={handlePick}
        onUploadPending={() => void uploadPending(itemId as number)}
      />

      <input
        ref={inputRef}
        className={styles.hiddenInput}
        type="file"
        multiple
        aria-label={strings.uploadInputLabel}
        onChange={(event) => void handleInputChange(event)}
      />

      {error && (
        <MessageBar className={styles.messageBar} intent="error">
          <MessageBarBody>
            <MessageBarTitle>
              {strings.loadError.replace("{0}", "")}
            </MessageBarTitle>
            {error.message}
          </MessageBarBody>
          <Button
            appearance="transparent"
            size="medium"
            shape="circular"
            icon={<DismissRegular />}
            aria-label={strings.deleteDialogCancel}
            onClick={clearError}
          />
        </MessageBar>
      )}

      <Stack
        gap="s"
        className={[styles.body, isDragOver ? styles.bodyDragOver : ""]
          .filter(Boolean)
          .join(" ")}
        aria-label={strings.attachmentsLabel}
        role="group"
        {...dropHandlers}
      >
        {isDragOver && (
          <AttachmentsDropOverlay
            label={strings.placeholderTitle}
            styles={styles}
          />
        )}
        {renderBody()}
      </Stack>

      <DeleteAttachmentDialog
        file={pendingDelete}
        title={strings.deleteDialogTitle}
        message={strings.deleteDialogMessage}
        confirmLabel={strings.deleteDialogConfirm}
        cancelLabel={strings.deleteDialogCancel}
        onConfirm={() => void confirmDelete()}
        onCancel={cancelDelete}
      />
    </Stack>
  );
});

ListItemAttachments.displayName = "ListItemAttachments";

export default ListItemAttachments;
