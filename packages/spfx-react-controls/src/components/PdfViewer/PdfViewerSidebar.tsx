"use client";

import * as React from "react";
import { tokens } from "@fluentui/react-components";
import {
  DocumentBulletListRegular,
  TextBulletListLtrRegular,
} from "@fluentui/react-icons";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { PdfOutline } from "./PdfOutline";
import { PdfThumbnail } from "./PdfThumbnail";
import { usePdfViewerStyles } from "./usePdfViewerStyles";
import type { PdfViewerSidebarProps } from "./PdfViewer.types";

export const PdfViewerSidebar: React.FC<PdfViewerSidebarProps> = ({
  pdf,
  mode,
  pages,
  currentPage,
  thumbnailWidth,
  onPageChange,
  onItemClick,
}) => {
  const styles = usePdfViewerStyles();

  const handleItemClick = React.useCallback<
    NonNullable<PdfViewerSidebarProps["onItemClick"]>
  >(
    (event): void => {
      onPageChange(event.pageNumber);
      onItemClick?.(event);
    },
    [onItemClick, onPageChange],
  );

  return (
    <Stack direction="vertical" className={styles.sidebar} gap="s">
      <Stack
        direction="horizontal"
        alignItems="center"
        gap="xs"
        className={styles.sidebarHeader}
      >
        {mode === "thumbnails" ? (
          <DocumentBulletListRegular />
        ) : (
          <TextBulletListLtrRegular />
        )}
        <TypographyControl fontWeight="semibold" fontSize="s">
          {mode === "thumbnails" ? "Thumbnails" : "Document outline"}
        </TypographyControl>
      </Stack>

      {mode === "thumbnails" ? (
        <Stack direction="vertical" gap="xs" className={styles.thumbnailList}>
          {pages.map((pageNumber) => (
            <Stack
              key={pageNumber}
              direction="vertical"
              gap="xxs"
              alignItems="center"
            >
              <PdfThumbnail
                pdf={pdf}
                pageNumber={pageNumber}
                width={thumbnailWidth}
                className={
                  pageNumber === currentPage
                    ? styles.thumbnailActive
                    : undefined
                }
                onItemClick={handleItemClick}
              />
              <TypographyControl
                fontSize="xs"
                color={tokens.colorNeutralForeground3}
              >
                Page {pageNumber}
              </TypographyControl>
            </Stack>
          ))}
        </Stack>
      ) : (
        <PdfOutline
          pdf={pdf}
          className={styles.outline}
          onItemClick={handleItemClick}
        />
      )}
    </Stack>
  );
};

PdfViewerSidebar.displayName = "PdfViewerSidebar";
