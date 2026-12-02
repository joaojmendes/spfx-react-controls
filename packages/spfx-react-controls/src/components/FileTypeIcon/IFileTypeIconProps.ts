import type * as React from "react";
import type { FileTypeIconSize } from "@fluentui/react-file-type-icons";
import type { FILE_TYPE_ICON_NAMES } from "./FileTypeIcon.constants";

export type { FileTypeIconSize };

/** Name of a Fluent file type icon, for example `docx`, `folder`, or `pbidashboard`. */
export type FileTypeIconName = (typeof FILE_TYPE_ICON_NAMES)[number];

/** A Fluent file type icon and the file extensions it represents. */
export interface IFileTypeIconInfo {
  name: FileTypeIconName;
  /** Extensions without the leading dot. Empty for icons such as `folder`. */
  extensions: readonly string[];
}

/** Which icon to show and where to load it from. */
export interface IFileTypeIconOptions {
  /** File name, path, or URL. The icon is picked from its extension. */
  path?: string;
  /** File extension, with or without the leading dot. Takes precedence over `path`. */
  extension?: string;
  /**
   * A specific icon, for example `folder`, `splist`, `sponews`, or `pbidashboard`.
   * Takes precedence over `extension` and `path`.
   */
  iconName?: FileTypeIconName;
  /** Icon size in pixels. @default 16 */
  size?: FileTypeIconSize;
  /** URL of the `item-types` folder, for self-hosting or sovereign clouds. @default Fluent CDN */
  baseUrl?: string;
}

export interface IFileTypeIconProps
  extends IFileTypeIconOptions,
    Omit<
      React.ImgHTMLAttributes<HTMLImageElement>,
      "src" | "srcSet" | "width" | "height" | "children"
    > {
  /** Accessible text. Defaults to the file extension or the icon name. Use `""` for decorative icons. */
  alt?: string;
}
