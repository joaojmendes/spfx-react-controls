import * as React from "react";
import { Image } from "@fluentui/react-components";
import { FILE_TYPE_ICON_DEFAULT_SIZE } from "./FileTypeIcon.constants";
import {
  getFileTypeIconLabel,
  getFileTypeIconSrcSet,
  getFileTypeIconUrl,
} from "./FileTypeIcon.utils";
import type { IFileTypeIconProps } from "./IFileTypeIconProps";

/**
 * FileTypeIcon — the modern Microsoft 365 file type icon for a file, extension,
 * or item such as a folder or list, from the Fluent UI file type icon set.
 */
export const FileTypeIcon: React.FC<IFileTypeIconProps> = ({
  path,
  extension,
  iconName,
  size = FILE_TYPE_ICON_DEFAULT_SIZE,
  baseUrl,
  alt,
  ...imageProps
}) => {
  const options = { path, extension, iconName, size, baseUrl };

  return (
    <Image
      {...imageProps}
      src={getFileTypeIconUrl(options)}
      srcSet={getFileTypeIconSrcSet(options)}
      alt={alt ?? getFileTypeIconLabel(options)}
      width={size}
      height={size}
    />
  );
};
