import { FileTypeIconMap } from "@fluentui/react-file-type-icons";
import {
  FILE_TYPE_ICON_CDN_BASE_URL,
  FILE_TYPE_ICON_DEFAULT_SIZE,
  FILE_TYPE_ICON_GENERIC,
  FILE_TYPE_ICON_NAMES,
  FILE_TYPE_ICON_SIZE_WITHOUT_HIGH_DPI,
} from "./FileTypeIcon.constants";
import type {
  FileTypeIconName,
  IFileTypeIconInfo,
  IFileTypeIconOptions,
} from "./IFileTypeIconProps";

/** All Fluent file type icons with the extensions each one represents. */
export const FILE_TYPE_ICONS: readonly IFileTypeIconInfo[] = FILE_TYPE_ICON_NAMES.map(
  (name) => ({ name, extensions: FileTypeIconMap[name]?.extensions ?? [] }),
);

const ICON_NAME_BY_EXTENSION = new Map<string, FileTypeIconName>(
  FILE_TYPE_ICONS.flatMap(({ name, extensions }) =>
    extensions.map((extension) => [extension, name] as const),
  ),
);

const getPathExtension = (path: string): string => {
  const fileName = path.split(/[?#]/)[0].split(/[\\/]/).pop() ?? "";
  const dotIndex = fileName.lastIndexOf(".");
  return dotIndex >= 0 ? fileName.slice(dotIndex + 1) : "";
};

const getExtension = ({ extension, path }: IFileTypeIconOptions): string =>
  (extension || (path ? getPathExtension(path) : ""))
    .trim()
    .replace(/^\.+/, "")
    .toLowerCase();

/** Resolves the icon for an icon name, extension, or file path. Unknown extensions get `genericfile`. */
export function getFileTypeIconName(options: IFileTypeIconOptions): FileTypeIconName {
  return (
    options.iconName ??
    ICON_NAME_BY_EXTENSION.get(getExtension(options)) ??
    FILE_TYPE_ICON_GENERIC
  );
}

const getIconUrl = (options: IFileTypeIconOptions, sizeFolderSuffix = ""): string => {
  const { size = FILE_TYPE_ICON_DEFAULT_SIZE, baseUrl = FILE_TYPE_ICON_CDN_BASE_URL } = options;
  const folder = `${baseUrl.replace(/\/+$/, "")}/${size}${sizeFolderSuffix}`;
  return `${folder}/${getFileTypeIconName(options)}.svg`;
};

/** Returns the SVG URL of the icon for an icon name, extension, or file path. */
export function getFileTypeIconUrl(options: IFileTypeIconOptions): string {
  return getIconUrl(options);
}

/**
 * Like Fluent, uses the dedicated 1.5x artwork at 150% display scaling, where
 * the standard SVG looks blurry, and the standard SVG at every other scale.
 */
export function getFileTypeIconSrcSet(options: IFileTypeIconOptions): string | undefined {
  if (options.size === FILE_TYPE_ICON_SIZE_WITHOUT_HIGH_DPI) return undefined;
  const standardUrl = getIconUrl(options);
  return `${standardUrl} 1x, ${getIconUrl(options, "_1.5x")} 1.5x, ${standardUrl} 2x`;
}

/** Default accessible text: the file extension, or the icon name. */
export function getFileTypeIconLabel(options: IFileTypeIconOptions): string {
  return options.iconName ?? (getExtension(options) || FILE_TYPE_ICON_GENERIC);
}
