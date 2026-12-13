"use client";

import * as React from "react";
import { cx } from "@emotion/css";
import { MessageBar, MessageBarBody } from "@fluentui/react-components";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { ReactQRCode } from "./engine/react-qr-code";
import { QRCodeActions } from "./QRCodeActions";
import { QRCodeErrorBoundary } from "./QRCodeErrorBoundary";
import type { QRCodeHandle, QRCodeProps } from "./QRCode.types";
import {
  DEFAULT_QR_CODE_DOWNLOAD_FORMATS,
  getQRCodeResetKey,
} from "./qrCodeHelpers";
import { useQRCodeActions } from "./useQRCodeActions";
import { useQRCodeStyles } from "./useQRCodeStyles";
import { useQRCodeStrings } from "../../hooks/useLocalizationStrings";

const DEFAULT_FILE_NAME = "qr-code";
const DEFAULT_DOWNLOAD_SIZE = 500;

export const QRCode = React.forwardRef<QRCodeHandle, QRCodeProps>(
  function QRCode(
    {
      className,
      style,
      responsive = false,
      ariaLabel,
      showActions = false,
      showCopyAction = true,
      downloadFormats = DEFAULT_QR_CODE_DOWNLOAD_FORMATS,
      downloadFileName = DEFAULT_FILE_NAME,
      downloadSize = DEFAULT_DOWNLOAD_SIZE,
      onCopy,
      onDownload,
      renderActions,
      errorContent,
      svgProps,
      size,
      ...qrCodeProps
    },
    forwardedRef,
  ) {
    const styles = useQRCodeStyles();
    const strings = useQRCodeStrings();
    const qrCodeRef = React.useRef<QRCodeHandle>(null);
    const resetKey = getQRCodeResetKey({ ...qrCodeProps, size, svgProps });
    const actions = useQRCodeActions({
      value: qrCodeProps.value,
      qrCodeRef,
      downloadFileName,
      downloadSize,
      onCopy,
      onDownload,
    });

    React.useImperativeHandle(
      forwardedRef,
      () => ({
        get svg(): SVGSVGElement | null {
          return qrCodeRef.current?.svg ?? null;
        },
        download: (options): void => qrCodeRef.current?.download(options),
      }),
      [],
    );

    const renderError = React.useCallback(
      (error: Error): React.ReactNode => {
        if (typeof errorContent === "function") return errorContent(error);
        if (errorContent) return errorContent;

        return (
          <MessageBar intent="error" className={styles.error}>
            <MessageBarBody>
              <TypographyControl as="span" fontSize="xs">
                {strings.generationError.replace("{0}", error.message)}
              </TypographyControl>
            </MessageBarBody>
          </MessageBar>
        );
      },
      [errorContent, styles.error],
    );

    const mergedSvgProps: React.SVGProps<SVGSVGElement> = {
      ...svgProps,
      "aria-label": ariaLabel ?? svgProps?.["aria-label"] ?? strings.code,
      style: {
        ...(responsive ? { width: "100%", height: "auto" } : undefined),
        ...svgProps?.style,
      },
    };

    return (
      <Stack
        direction="vertical"
        gap="xs"
        className={cx(styles.root, responsive && styles.responsive, className)}
        style={style}
      >
        <Stack
          direction="vertical"
          className={styles.preview}
          width={responsive ? "100%" : undefined}
          style={responsive && size ? { maxWidth: size } : undefined}
        >
          <QRCodeErrorBoundary key={resetKey} fallback={renderError}>
            <ReactQRCode
              {...qrCodeProps}
              ref={qrCodeRef}
              size={size}
              svgProps={mergedSvgProps}
            />
          </QRCodeErrorBoundary>
        </Stack>

        {showActions && (
          <QRCodeActions
            context={actions}
            formats={downloadFormats}
            showCopyAction={showCopyAction}
            renderActions={renderActions}
          />
        )}
      </Stack>
    );
  },
);
