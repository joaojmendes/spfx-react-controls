import * as React from "react";
import {
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  MenuPopover,
  MenuTrigger,
  Toolbar,
  ToolbarButton,
  Tooltip,
} from "@fluentui/react-components";
import { ArrowDownload20Regular, Copy20Regular } from "@fluentui/react-icons";
import { TypographyControl } from "../TypographyControl";
import type { QRCodeActionsProps, QRCodeDownloadFormat } from "./QRCode.types";
import { useQRCodeStyles } from "./useQRCodeStyles";
import { useQRCodeStrings } from "../../hooks/useLocalizationStrings";

const getFormatLabel = (format: QRCodeDownloadFormat): string =>
  format === "jpeg" ? "JPEG" : format.toUpperCase();

export const QRCodeActions: React.FC<QRCodeActionsProps> = ({
  context,
  formats,
  showCopyAction,
  renderActions,
}) => {
  const styles = useQRCodeStyles();
  const strings = useQRCodeStrings();

  return (
    <Toolbar
      size="small"
      aria-label={strings.actions}
      className={styles.actions}
    >
      {showCopyAction && (
        <Tooltip content={strings.copyEncodedValue} relationship="label">
          <ToolbarButton
            appearance="subtle"
            icon={<Copy20Regular />}
            onClick={() => {
              void context.copy().catch(() => undefined);
            }}
          >
            <TypographyControl as="span" fontSize="xs">
              {strings.copy}
            </TypographyControl>
          </ToolbarButton>
        </Tooltip>
      )}

      {formats.length > 0 && (
        <Menu positioning="below-start">
          <MenuTrigger disableButtonEnhancement>
            <MenuButton
              appearance="subtle"
              size="small"
              icon={<ArrowDownload20Regular />}
            >
              <TypographyControl as="span" fontSize="xs">
                {strings.download}
              </TypographyControl>
            </MenuButton>
          </MenuTrigger>
          <MenuPopover>
            <MenuList>
              {formats.map((format) => (
                <MenuItem key={format} onClick={() => context.download(format)}>
                  <TypographyControl as="span" fontSize="xs">
                    {strings.downloadFormat.replace(
                      "{0}",
                      getFormatLabel(format),
                    )}
                  </TypographyControl>
                </MenuItem>
              ))}
            </MenuList>
          </MenuPopover>
        </Menu>
      )}

      {renderActions?.(context)}
    </Toolbar>
  );
};
