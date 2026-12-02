import React, { useCallback, useRef, useState } from "react";
import { tokens } from "@fluentui/react-components";
import {
  ArrowUploadRegular,
  CheckmarkCircleRegular,
  DismissCircleRegular,
  DismissRegular,
  DocumentPdfRegular,
  DocumentRegular,
  FolderZipRegular,
  ImageRegular,
  MusicNote2Regular,
  SlideTextRegular,
  TableSimpleRegular,
  TextEditStyleRegular,
  VideoRegular,
} from "@fluentui/react-icons";
import { PageHeader } from "../../components/PageHeader";
import { ShowcaseSection } from "../../components/ShowcaseSection";
import { dropzoneProps } from "../../data/componentProps";
import {
  Dropzone,
  DropzoneFullScreen,
  IMAGE_MIME_TYPE,
  Stack,
  TypographyControl,
} from "@spteck/spfx-react-controls";
import type { FileRejection, FileWithPath } from "@spteck/spfx-react-controls";
import { Button } from "@fluentui/react-components";
import {
  dropzoneBasicCode,
  dropzoneImagesOnlyCode,
  dropzoneMaxSizeCode,
  dropzoneLoadingCode,
  dropzoneDisabledCode,
  dropzoneOpenRefCode,
  dropzoneFilledCode,
  dropzoneFullScreenCode,
} from "../../data/dropzoneShowcaseCodeSamples";

/** Returns a Fluent icon + accent color based on file extension */
const getFileTypeIcon = (
  fileName: string,
): { icon: React.ReactElement; color: string } => {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";

  // Images
  if (["png", "jpg", "jpeg", "gif", "svg", "webp", "bmp", "ico", "tiff"].includes(ext))
    return { icon: <ImageRegular style={{ fontSize: 14 }} />, color: tokens.colorPaletteBerryForeground1 };

  // PDF
  if (ext === "pdf")
    return { icon: <DocumentPdfRegular style={{ fontSize: 14 }} />, color: tokens.colorPaletteRedForeground1 };

  // Word
  if (["doc", "docx", "odt", "rtf"].includes(ext))
    return { icon: <TextEditStyleRegular style={{ fontSize: 14 }} />, color: tokens.colorPaletteBlueForeground2 };

  // Excel / CSV
  if (["xls", "xlsx", "csv", "ods"].includes(ext))
    return { icon: <TableSimpleRegular style={{ fontSize: 14 }} />, color: tokens.colorPaletteGreenForeground1 };

  // PowerPoint
  if (["ppt", "pptx", "odp"].includes(ext))
    return { icon: <SlideTextRegular style={{ fontSize: 14 }} />, color: tokens.colorPaletteMarigoldForeground1 };

  // Video
  if (["mp4", "mov", "avi", "mkv", "webm", "wmv"].includes(ext))
    return { icon: <VideoRegular style={{ fontSize: 14 }} />, color: tokens.colorPalettePurpleForeground2 };

  // Audio
  if (["mp3", "wav", "ogg", "flac", "aac", "wma"].includes(ext))
    return { icon: <MusicNote2Regular style={{ fontSize: 14 }} />, color: tokens.colorPalettePinkForeground2 };

  // Archives
  if (["zip", "rar", "7z", "tar", "gz", "bz2"].includes(ext))
    return { icon: <FolderZipRegular style={{ fontSize: 14 }} />, color: tokens.colorPaletteMarigoldForeground2 };

  // Default
  return { icon: <DocumentRegular style={{ fontSize: 14 }} />, color: tokens.colorNeutralForeground3 };
};

/** Renders a removable file chip with a file-type icon */
const FileChip: React.FC<{ name: string; onRemove: () => void }> = ({ name, onRemove }) => {
  const { icon, color } = getFileTypeIcon(name);
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "3px 8px 3px 6px",
        borderRadius: tokens.borderRadiusMedium,
        backgroundColor: tokens.colorNeutralBackground3,
        fontSize: 12,
        color: tokens.colorNeutralForeground2,
        maxWidth: 240,
      }}
    >
      <span style={{ display: "inline-flex", color, flexShrink: 0 }}>{icon}</span>
      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
        {name}
      </span>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        aria-label={`Remove ${name}`}
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: 0,
          color: tokens.colorNeutralForeground3,
          flexShrink: 0,
        }}
      >
        <DismissRegular style={{ fontSize: 14 }} />
      </button>
    </span>
  );
};

/** Renders the list of accepted file chips with an optional clear-all button */
const FileList: React.FC<{
  files: FileWithPath[];
  onRemove: (index: number) => void;
  onClearAll: () => void;
}> = ({ files, onRemove, onClearAll }) => {
  if (files.length === 0) return null;
  return (
    <Stack direction="vertical" gap="xs" style={{ marginTop: 8 }}>
      <Stack direction="horizontal" gap="xs" alignItems="center" style={{ flexWrap: "wrap" }}>
        {files.map((f, i) => (
          <FileChip key={`${f.name}-${i}`} name={f.name} onRemove={() => onRemove(i)} />
        ))}
      </Stack>
      {files.length > 1 && (
        <Button
          size="small"
          appearance="subtle"
          onClick={onClearAll}
          style={{ alignSelf: "flex-start" }}
        >
          Clear all
        </Button>
      )}
    </Stack>
  );
};

export const DropzoneShowcase: React.FC = () => {
  const [basicFiles, setBasicFiles] = useState<FileWithPath[]>([]);
  const [imageFiles, setImageFiles] = useState<FileWithPath[]>([]);
  const [maxFiles, setMaxFiles] = useState<FileWithPath[]>([]);
  const [rejected, setRejected] = useState<FileRejection[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingFiles, setLoadingFiles] = useState<FileWithPath[]>([]);
  const [openRefFiles, setOpenRefFiles] = useState<FileWithPath[]>([]);
  const [filledFiles, setFilledFiles] = useState<FileWithPath[]>([]);
  const [fullScreenFiles, setFullScreenFiles] = useState<FileWithPath[]>([]);
  const [fullScreenActive, setFullScreenActive] = useState(false);
  const openRef = useRef<(() => void) | undefined>(undefined);

  /** Helper to remove a file at a given index from a setter */
  const removeAt = useCallback(
    (setter: React.Dispatch<React.SetStateAction<FileWithPath[]>>, index: number) => {
      setter((prev) => prev.filter((_, i) => i !== index));
    },
    [],
  );

  /** Helper: append files (deduplicate by name + size) */
  const appendFiles = useCallback(
    (setter: React.Dispatch<React.SetStateAction<FileWithPath[]>>, incoming: FileWithPath[]) => {
      setter((prev) => {
        const existing = new Set(prev.map((f) => `${f.name}::${f.size}`));
        const newFiles = incoming.filter((f) => !existing.has(`${f.name}::${f.size}`));
        return [...prev, ...newFiles];
      });
    },
    [],
  );

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Dropzone"
        description="Drag-and-drop file upload component built on react-dropzone with Fluent UI 9 styling. Supports MIME-type filtering, file-size limits, loading state, and full-screen drop overlay."
      />

      {/* Basic */}
      <ShowcaseSection
        title="Basic Dropzone"
        description="Drop files or click to open the file picker."
        properties={dropzoneProps}
        code={dropzoneBasicCode}
      >
        <Dropzone
          onDrop={(accepted) => appendFiles(setBasicFiles, accepted)}
          styles={{ maxWidth: 480 }}
        >
          <Dropzone.Idle>
            <Stack direction="vertical" gap="s" alignItems="center">
              <ArrowUploadRegular
                style={{ fontSize: 48, color: tokens.colorNeutralForeground3 }}
              />
              <TypographyControl>
                Drag files here or click to select
              </TypographyControl>
            </Stack>
          </Dropzone.Idle>
          <Dropzone.Accept>
            <Stack direction="vertical" gap="s" alignItems="center">
              <CheckmarkCircleRegular
                style={{ fontSize: 48, color: tokens.colorPaletteGreenForeground1 }}
              />
              <TypographyControl>Drop to upload</TypographyControl>
            </Stack>
          </Dropzone.Accept>
          <Dropzone.Reject>
            <Stack direction="vertical" gap="s" alignItems="center">
              <DismissCircleRegular
                style={{ fontSize: 48, color: tokens.colorPaletteRedForeground1 }}
              />
              <TypographyControl>File type not accepted</TypographyControl>
            </Stack>
          </Dropzone.Reject>
        </Dropzone>
        <FileList
          files={basicFiles}
          onRemove={(i) => removeAt(setBasicFiles, i)}
          onClearAll={() => setBasicFiles([])}
        />
      </ShowcaseSection>

      {/* Images only */}
      <ShowcaseSection
        title="Images Only"
        description="Restrict accepted file types using MIME type constants."
        code={dropzoneImagesOnlyCode}
      >
        <Dropzone
          onDrop={(accepted) => appendFiles(setImageFiles, accepted)}
          accept={IMAGE_MIME_TYPE}
          styles={{ maxWidth: 480 }}
        >
          <Dropzone.Idle>
            <Stack direction="vertical" gap="s" alignItems="center">
              <ImageRegular
                style={{ fontSize: 48, color: tokens.colorNeutralForeground3 }}
              />
              <TypographyControl>
                Drop images here (PNG, JPG, SVG, etc.)
              </TypographyControl>
            </Stack>
          </Dropzone.Idle>
          <Dropzone.Accept>
            <Stack direction="vertical" gap="s" alignItems="center">
              <CheckmarkCircleRegular
                style={{ fontSize: 48, color: tokens.colorPaletteGreenForeground1 }}
              />
              <TypographyControl>Drop to upload</TypographyControl>
            </Stack>
          </Dropzone.Accept>
          <Dropzone.Reject>
            <Stack direction="vertical" gap="s" alignItems="center">
              <DismissCircleRegular
                style={{ fontSize: 48, color: tokens.colorPaletteRedForeground1 }}
              />
              <TypographyControl>Only image files are accepted</TypographyControl>
            </Stack>
          </Dropzone.Reject>
        </Dropzone>
        <FileList
          files={imageFiles}
          onRemove={(i) => removeAt(setImageFiles, i)}
          onClearAll={() => setImageFiles([])}
        />
      </ShowcaseSection>

      {/* Max size & max files */}
      <ShowcaseSection
        title="Max Size & Max Files"
        description="Limit file size and number of files per drop."
        code={dropzoneMaxSizeCode}
      >
        <Dropzone
          onDrop={(accepted) => appendFiles(setMaxFiles, accepted)}
          onReject={(rejections) => setRejected(rejections)}
          maxSize={5 * 1024 * 1024}
          maxFiles={3}
          styles={{ maxWidth: 480 }}
        >
          <Dropzone.Idle>
            <Stack direction="vertical" gap="s" alignItems="center">
              <DocumentRegular
                style={{ fontSize: 48, color: tokens.colorNeutralForeground3 }}
              />
              <TypographyControl>Max 3 files, 5 MB each</TypographyControl>
            </Stack>
          </Dropzone.Idle>
          <Dropzone.Accept>
            <Stack direction="vertical" gap="s" alignItems="center">
              <CheckmarkCircleRegular
                style={{ fontSize: 48, color: tokens.colorPaletteGreenForeground1 }}
              />
              <TypographyControl>Drop to upload</TypographyControl>
            </Stack>
          </Dropzone.Accept>
          <Dropzone.Reject>
            <Stack direction="vertical" gap="s" alignItems="center">
              <DismissCircleRegular
                style={{ fontSize: 48, color: tokens.colorPaletteRedForeground1 }}
              />
              <TypographyControl>File too large or too many files</TypographyControl>
            </Stack>
          </Dropzone.Reject>
        </Dropzone>
        <FileList
          files={maxFiles}
          onRemove={(i) => removeAt(setMaxFiles, i)}
          onClearAll={() => setMaxFiles([])}
        />
        {rejected.length > 0 && (
          <Stack direction="horizontal" gap="xs" style={{ marginTop: 4, flexWrap: "wrap" }}>
            <TypographyControl fontSize="xs" color={tokens.colorPaletteRedForeground1}>
              Rejected: {rejected.map((r) => r.file.name).join(", ")}
            </TypographyControl>
          </Stack>
        )}
      </ShowcaseSection>

      {/* Loading state */}
      <ShowcaseSection
        title="Loading State"
        description="Show a Fluent UI Spinner overlay while uploading."
        code={dropzoneLoadingCode}
      >
        <Dropzone
          onDrop={(accepted) => {
            appendFiles(setLoadingFiles, accepted);
            setLoading(true);
            setTimeout(() => setLoading(false), 2000);
          }}
          loading={loading}
          styles={{ maxWidth: 480 }}
        >
          <Dropzone.Idle>
            <Stack direction="vertical" gap="s" alignItems="center">
              <ArrowUploadRegular
                style={{ fontSize: 48, color: tokens.colorNeutralForeground3 }}
              />
              <TypographyControl>
                Drop files — loading overlay appears for 2 s
              </TypographyControl>
            </Stack>
          </Dropzone.Idle>
          <Dropzone.Accept>
            <Stack direction="vertical" gap="s" alignItems="center">
              <CheckmarkCircleRegular
                style={{ fontSize: 48, color: tokens.colorPaletteGreenForeground1 }}
              />
              <TypographyControl>Drop to upload</TypographyControl>
            </Stack>
          </Dropzone.Accept>
        </Dropzone>
        <FileList
          files={loadingFiles}
          onRemove={(i) => removeAt(setLoadingFiles, i)}
          onClearAll={() => setLoadingFiles([])}
        />
      </ShowcaseSection>

      {/* Disabled */}
      <ShowcaseSection
        title="Disabled"
        description="Dropzone in disabled state — no interaction allowed."
        code={dropzoneDisabledCode}
      >
        <Dropzone onDrop={() => {}} disabled styles={{ maxWidth: 480 }}>
          <Dropzone.Idle>
            <Stack direction="vertical" gap="s" alignItems="center">
              <ArrowUploadRegular
                style={{ fontSize: 48, color: tokens.colorNeutralForeground4 }}
              />
              <TypographyControl color={tokens.colorNeutralForeground4}>
                Dropzone is disabled
              </TypographyControl>
            </Stack>
          </Dropzone.Idle>
        </Dropzone>
      </ShowcaseSection>

      {/* Programmatic open */}
      <ShowcaseSection
        title="Programmatic Open"
        description="Open the file picker via an external button using openRef."
        code={dropzoneOpenRefCode}
      >
        <Stack direction="vertical" gap="m">
          <Dropzone
            onDrop={(accepted) => appendFiles(setOpenRefFiles, accepted)}
            openRef={openRef}
            styles={{ maxWidth: 480 }}
          >
            <Dropzone.Idle>
              <Stack direction="vertical" gap="s" alignItems="center">
                <ArrowUploadRegular
                  style={{ fontSize: 48, color: tokens.colorNeutralForeground3 }}
                />
                <TypographyControl>
                  Drag files here or use the button below
                </TypographyControl>
              </Stack>
            </Dropzone.Idle>
            <Dropzone.Accept>
              <Stack direction="vertical" gap="s" alignItems="center">
                <CheckmarkCircleRegular
                  style={{ fontSize: 48, color: tokens.colorPaletteGreenForeground1 }}
                />
                <TypographyControl>Drop to upload</TypographyControl>
              </Stack>
            </Dropzone.Accept>
          </Dropzone>
          <Button
            appearance="primary"
            onClick={() => openRef.current?.()}
            style={{ alignSelf: "flex-start" }}
          >
            Select files
          </Button>
          <FileList
            files={openRefFiles}
            onRemove={(i) => removeAt(setOpenRefFiles, i)}
            onClearAll={() => setOpenRefFiles([])}
          />
        </Stack>
      </ShowcaseSection>

      {/* Filled appearance */}
      <ShowcaseSection
        title="Filled Appearance"
        description="Alternative visual style with a filled background."
        code={dropzoneFilledCode}
      >
        <Dropzone
          onDrop={(accepted) => appendFiles(setFilledFiles, accepted)}
          appearance="filled"
          styles={{ maxWidth: 480 }}
        >
          <Dropzone.Idle>
            <Stack direction="vertical" gap="s" alignItems="center">
              <ArrowUploadRegular
                style={{ fontSize: 48, color: tokens.colorNeutralForeground3 }}
              />
              <TypographyControl>Filled appearance variant</TypographyControl>
            </Stack>
          </Dropzone.Idle>
          <Dropzone.Accept>
            <Stack direction="vertical" gap="s" alignItems="center">
              <CheckmarkCircleRegular
                style={{ fontSize: 48, color: tokens.colorPaletteGreenForeground1 }}
              />
              <TypographyControl>Drop to upload</TypographyControl>
            </Stack>
          </Dropzone.Accept>
        </Dropzone>
        <FileList
          files={filledFiles}
          onRemove={(i) => removeAt(setFilledFiles, i)}
          onClearAll={() => setFilledFiles([])}
        />
      </ShowcaseSection>

      {/* FullScreen */}
      <ShowcaseSection
        title="FullScreen Dropzone"
        description="A full-screen overlay that appears when files are dragged over the browser window. Toggle it on, then drag an image file onto the page."
        code={dropzoneFullScreenCode}
      >
        <Stack direction="vertical" gap="m">
          <Button
            appearance={fullScreenActive ? "primary" : "secondary"}
            onClick={() => setFullScreenActive((prev) => !prev)}
          >
            {fullScreenActive ? "Disable FullScreen Dropzone" : "Enable FullScreen Dropzone"}
          </Button>
          <TypographyControl fontSize="sm" color={tokens.colorNeutralForeground3}>
            {fullScreenActive
              ? "Active — drag an image file anywhere on this page to see the overlay."
              : "Click the button above to activate, then drag a file onto the page."}
          </TypographyControl>
        </Stack>
        <DropzoneFullScreen
          active={fullScreenActive}
          onDrop={(accepted) => {
            appendFiles(setFullScreenFiles, accepted);
            setFullScreenActive(false);
          }}
          accept={IMAGE_MIME_TYPE}
        >
          <Dropzone.Accept>
            <Stack direction="vertical" gap="s" alignItems="center">
              <CheckmarkCircleRegular
                style={{ fontSize: 64, color: tokens.colorPaletteGreenForeground1 }}
              />
              <TypographyControl style={{ fontSize: 20 }}>
                Drop images anywhere on the page
              </TypographyControl>
            </Stack>
          </Dropzone.Accept>
          <Dropzone.Reject>
            <Stack direction="vertical" gap="s" alignItems="center">
              <DismissCircleRegular
                style={{ fontSize: 64, color: tokens.colorPaletteRedForeground1 }}
              />
              <TypographyControl style={{ fontSize: 20 }}>
                Only images are accepted
              </TypographyControl>
            </Stack>
          </Dropzone.Reject>
        </DropzoneFullScreen>
        <FileList
          files={fullScreenFiles}
          onRemove={(i) => removeAt(setFullScreenFiles, i)}
          onClearAll={() => setFullScreenFiles([])}
        />
      </ShowcaseSection>
    </Stack>
  );
};

export default DropzoneShowcase;
