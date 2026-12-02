import React, { useMemo, useState } from "react";
import { SearchBox, tokens } from "@fluentui/react-components";
import {
  FILE_TYPE_ICONS,
  FileTypeIcon,
  Grid,
  Stack,
  TypographyControl,
} from "@spteck/spfx-react-controls";
import type { FileTypeIconSize, IFileTypeIconInfo } from "@spteck/spfx-react-controls";
import { PageHeader } from "../../components/PageHeader";
import { ShowcaseSection } from "../../components/ShowcaseSection";
import { fileTypeIconProps } from "../../data/componentProps";
import {
  fileTypeIconFilesCode,
  fileTypeIconGalleryCode,
  fileTypeIconSizesCode,
} from "../../data/fileTypeIconShowcaseCodeSamples";

const libraryFiles = [
  "https://contoso.sharepoint.com/sites/finance/Shared Documents/Q4 Financial Report.docx",
  "Budget 2027.xlsx",
  "Board presentation.pptx",
  "Supplier contract.pdf",
  "Team notebook.one",
  "Office move plan.mpp",
  "Data center layout.vsdx",
  "Customer survey.csv",
  "Product launch.loop",
  "Sales performance.pbix",
  "Churn analysis.ipynb",
  "Release notes.md",
  "Onboarding video.mp4",
  "Podcast episode.m4a",
  "Brand assets.zip",
  "Engine housing.dwg",
  "Campaign banner.psd",
  "Setup.unknown",
];

const iconSizes: FileTypeIconSize[] = [16, 20, 24, 32, 40, 48, 64, 96];

const VISIBLE_EXTENSIONS = 6;

const extensionCount = FILE_TYPE_ICONS.reduce(
  (count, icon) => count + icon.extensions.length,
  0,
);

const surfaceStyle: React.CSSProperties = {
  boxSizing: "border-box",
  borderRadius: tokens.borderRadiusLarge,
};

const cardStyle: React.CSSProperties = {
  boxSizing: "border-box",
  height: "100%",
  borderRadius: tokens.borderRadiusMedium,
  border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
  textAlign: "center",
};

const getFileName = (path: string): string => path.split("/").pop() ?? path;

const matchesQuery = (icon: IFileTypeIconInfo, query: string): boolean =>
  icon.name.includes(query) ||
  icon.extensions.some((extension) => extension.includes(query));

const describeExtensions = (extensions: readonly string[], query: string): string => {
  if (extensions.length === 0) return "No extension, use iconName";
  const matching = query ? extensions.filter((extension) => extension.includes(query)) : [];
  const ordered = [...matching, ...extensions.filter((extension) => !matching.includes(extension))];
  const visible = ordered.slice(0, VISIBLE_EXTENSIONS).map((extension) => `.${extension}`);
  const hiddenCount = extensions.length - visible.length;
  return hiddenCount > 0 ? `${visible.join(" ")} +${hiddenCount} more` : visible.join(" ");
};

const PreviewSurface: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Stack
    padding="m"
    width="100%"
    background={tokens.colorNeutralBackground2}
    style={surfaceStyle}
  >
    {children}
  </Stack>
);

const LibraryFilesSample: React.FC = () => (
  <Grid minItemWidth={240} verticalSpacing="s" horizontalSpacing="m">
    {libraryFiles.map((file) => (
      <Stack key={file} direction="horizontal" alignItems="center" gap="s">
        <FileTypeIcon path={file} size={20} alt="" />
        <TypographyControl truncate>{getFileName(file)}</TypographyControl>
      </Stack>
    ))}
  </Grid>
);

const SizesSample: React.FC = () => (
  <Stack direction="horizontal" alignItems="end" gap="l" wrap>
    {iconSizes.map((size) => (
      <Stack key={size} direction="vertical" alignItems="center" gap="xs">
        <FileTypeIcon extension="docx" size={size} />
        <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
          {`${size}px`}
        </TypographyControl>
      </Stack>
    ))}
  </Stack>
);

const IconCard: React.FC<{ icon: IFileTypeIconInfo; query: string }> = ({ icon, query }) => (
  <Stack
    direction="vertical"
    alignItems="center"
    gap="xs"
    padding="m"
    background={tokens.colorNeutralBackground1}
    style={cardStyle}
  >
    <FileTypeIcon iconName={icon.name} size={48} alt="" loading="lazy" />
    <TypographyControl fontWeight="semibold">{icon.name}</TypographyControl>
    <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3} wrap>
      {describeExtensions(icon.extensions, query)}
    </TypographyControl>
  </Stack>
);

const GallerySample: React.FC = () => {
  const [search, setSearch] = useState("");
  const query = search.trim().replace(/^\.+/, "").toLowerCase();
  const icons = useMemo(
    () => FILE_TYPE_ICONS.filter((icon) => matchesQuery(icon, query)),
    [query],
  );

  return (
    <Stack direction="vertical" gap="m" width="100%">
      <Stack
        direction="horizontal"
        alignItems="center"
        justifyContent="space-between"
        gap="m"
        wrap
      >
        <SearchBox
          aria-label="Search icons"
          placeholder="Search by icon name or extension, for example dwg"
          value={search}
          onChange={(_event, data) => setSearch(data.value)}
          style={{ width: 360, maxWidth: "100%" }}
        />
        <TypographyControl fontSize="s" color={tokens.colorNeutralForeground3}>
          {`${icons.length} of ${FILE_TYPE_ICONS.length} icons · ${extensionCount} extensions`}
        </TypographyControl>
      </Stack>
      <Grid minItemWidth={170} verticalSpacing="m" horizontalSpacing="m">
        {icons.map((icon) => (
          <IconCard key={icon.name} icon={icon} query={query} />
        ))}
      </Grid>
    </Stack>
  );
};

export const FileTypeIconShowcase: React.FC = () => (
  <Stack direction="vertical" gap="l">
    <PageHeader
      title="FileTypeIcon"
      description="The modern Microsoft 365 file type icons used by OneDrive, SharePoint, and Teams: 94 icons for 531 file extensions, folders, lists, news, Loop, Planner, and Power BI, in every size from 16 to 96 pixels."
      badge="New"
    />

    <ShowcaseSection
      title="Files in a document library"
      description="Pass a file name, path, or URL. The icon comes from the extension, and unknown extensions show the generic file icon."
      properties={fileTypeIconProps}
      code={fileTypeIconFilesCode}
    >
      <PreviewSurface>
        <LibraryFilesSample />
      </PreviewSurface>
    </ShowcaseSection>

    <ShowcaseSection
      title="Sizes"
      description="Every Fluent size, with dedicated artwork at 150% display scaling so icons stay sharp."
      code={fileTypeIconSizesCode}
    >
      <PreviewSurface>
        <SizesSample />
      </PreviewSurface>
    </ShowcaseSection>

    <ShowcaseSection
      title="All icons"
      description="Every available icon and the extensions it represents. Icons without an extension, such as folders, lists, and news, are shown with iconName."
      code={fileTypeIconGalleryCode}
    >
      <PreviewSurface>
        <GallerySample />
      </PreviewSurface>
    </ShowcaseSection>
  </Stack>
);
