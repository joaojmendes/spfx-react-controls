"use client";

import * as React from "react";
import clsx from "clsx";
import {
  Input,
  Select,
  ToggleButton,
  Toolbar,
  ToolbarButton,
  ToolbarDivider,
  Tooltip,
} from "@fluentui/react-components";
import {
  ArrowResetRegular,
  ArrowRotateClockwiseRegular,
  ChevronLeftRegular,
  ChevronRightRegular,
  PanelLeftRegular,
  TextBulletListLtrRegular,
  ZoomInRegular,
  ZoomOutRegular,
} from "@fluentui/react-icons";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { usePdfViewerStyles } from "./usePdfViewerStyles";
import type { PdfViewerToolbarProps } from "./PdfViewer.types";
import { usePdfViewerStrings } from "../../hooks/useLocalizationStrings";

export const PdfViewerToolbar: React.FC<PdfViewerToolbarProps> = ({
  className,
  currentPage,
  numPages,
  scale,
  showThumbnails,
  showOutline,
  sidebarMode,
  onPageChange,
  onZoomChange,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onRotate,
  onToggleThumbnails,
  onToggleOutline,
  toolbarContent,
}) => {
  const styles = usePdfViewerStyles();
  const strings = usePdfViewerStrings();
  const zoomValue = String(Math.round(scale * 100));

  const handlePageInput = (value: string): void => {
    const pageNumber = Number(value);
    if (Number.isFinite(pageNumber)) {
      onPageChange(pageNumber);
    }
  };

  return (
    <Toolbar
      aria-label={strings.controls}
      className={clsx(styles.toolbar, className)}
    >
      <Stack
        direction="horizontal"
        alignItems="center"
        gap="xs"
        className={styles.toolbarGroup}
      >
        <Tooltip content={strings.previousPage} relationship="label">
          <ToolbarButton
            icon={<ChevronLeftRegular />}
            aria-label={strings.previousPage}
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
          />
        </Tooltip>
        <Input
          className={styles.pageInput}
          size="small"
          type="number"
          min={1}
          max={numPages || undefined}
          value={String(currentPage)}
          aria-label={strings.currentPage}
          onChange={(event) => handlePageInput(event.currentTarget.value)}
        />
        <TypographyControl fontSize="xs" className={styles.pageCount}>
          {strings.pageOf.replace("{0}", String(numPages || "—"))}
        </TypographyControl>
        <Tooltip content={strings.nextPage} relationship="label">
          <ToolbarButton
            icon={<ChevronRightRegular />}
            aria-label={strings.nextPage}
            disabled={!numPages || currentPage >= numPages}
            onClick={() => onPageChange(currentPage + 1)}
          />
        </Tooltip>
      </Stack>

      <ToolbarDivider />

      <Stack
        direction="horizontal"
        alignItems="center"
        gap="xs"
        className={styles.toolbarGroup}
      >
        <Tooltip content={strings.zoomOut} relationship="label">
          <ToolbarButton
            icon={<ZoomOutRegular />}
            aria-label={strings.zoomOut}
            onClick={onZoomOut}
          />
        </Tooltip>
        <Select
          className={styles.zoomSelect}
          size="small"
          value={zoomValue}
          aria-label={strings.zoomLevel}
          onChange={(event) =>
            onZoomChange(Number(event.currentTarget.value) / 100)
          }
        >
          <option value="50">50%</option>
          <option value="75">75%</option>
          <option value="100">100%</option>
          <option value="125">125%</option>
          <option value="150">150%</option>
          <option value="200">200%</option>
        </Select>
        <Tooltip content={strings.zoomIn} relationship="label">
          <ToolbarButton
            icon={<ZoomInRegular />}
            aria-label={strings.zoomIn}
            onClick={onZoomIn}
          />
        </Tooltip>
        <Tooltip content={strings.resetZoom} relationship="label">
          <ToolbarButton
            icon={<ArrowResetRegular />}
            aria-label={strings.resetZoom}
            onClick={onResetZoom}
          />
        </Tooltip>
      </Stack>

      <ToolbarDivider />

      <Tooltip content={strings.rotatePage} relationship="label">
        <ToolbarButton
          icon={<ArrowRotateClockwiseRegular />}
          aria-label={strings.rotatePage}
          onClick={onRotate}
        />
      </Tooltip>

      {showThumbnails && (
        <Tooltip content={strings.showThumbnails} relationship="label">
          <ToggleButton
            icon={<PanelLeftRegular />}
            aria-label={strings.showThumbnails}
            checked={sidebarMode === "thumbnails"}
            onClick={onToggleThumbnails}
          />
        </Tooltip>
      )}
      {showOutline && (
        <Tooltip content={strings.showOutline} relationship="label">
          <ToggleButton
            icon={<TextBulletListLtrRegular />}
            aria-label={strings.showOutline}
            checked={sidebarMode === "outline"}
            onClick={onToggleOutline}
          />
        </Tooltip>
      )}

      {toolbarContent}
    </Toolbar>
  );
};

PdfViewerToolbar.displayName = "PdfViewerToolbar";
