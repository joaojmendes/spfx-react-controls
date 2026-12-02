import * as React from 'react';
import type { IListItemAttachmentFile } from './IListItemAttachmentsProps';

export interface IUseAttachmentFileActionsOptions {
  /** Opens the file in a new tab instead of navigating the current one. */
  openInNewWindow: boolean;
}

export interface IUseAttachmentFileActionsResult {
  openFile: (file: IListItemAttachmentFile) => void;
  downloadFile: (file: IListItemAttachmentFile) => void;
}

const toAbsoluteUrl = (serverRelativeUrl: string): string =>
  new URL(serverRelativeUrl, window.location.origin).toString();

/** Open and download behaviour shared by every attachment layout. */
export const useAttachmentFileActions = ({
  openInNewWindow,
}: IUseAttachmentFileActionsOptions): IUseAttachmentFileActionsResult => {
  const openFile = React.useCallback(
    (file: IListItemAttachmentFile) => {
      const url = toAbsoluteUrl(file.ServerRelativeUrl);
      if (openInNewWindow) {
        window.open(url, '_blank', 'noopener,noreferrer');
      } else {
        window.location.assign(url);
      }
    },
    [openInNewWindow],
  );

  const downloadFile = React.useCallback((file: IListItemAttachmentFile) => {
    const anchor = document.createElement('a');
    anchor.href = toAbsoluteUrl(file.ServerRelativeUrl);
    anchor.download = file.FileName;
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  }, []);

  return { openFile, downloadFile };
};
