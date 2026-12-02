import * as React from "react";
import {
  Button,
  MessageBar,
  MessageBarActions,
  MessageBarBody,
  MessageBarTitle,
  Spinner,
} from "@fluentui/react-components";
import { useCommonStrings } from "../../hooks/useLocalizationStrings";
import { Stack } from "../stack";
import { TypographyControl } from "../typographyControl";
import type { ISecurityTrimmedControlProps } from "./ISecurityTrimmedControlProps";
import { useSecurityTrimmedControl } from "./useSecurityTrimmedControl";
import { useSecurityTrimmedControlStyles } from "./useSecurityTrimmedControlStyles";

export const SecurityTrimmedControl: React.FC<
  ISecurityTrimmedControlProps
> = ({
  children,
  showLoadingAnimation = false,
  loadingControl,
  noPermissionsControl,
  errorControl,
  onPermissionsChecked,
  onError,
  loadingMessage,
  errorMessage,
  retryMessage,
  className,
  style,
  ...checkOptions
}) => {
  const commonStrings = useCommonStrings();
  const styles = useSecurityTrimmedControlStyles();
  const { hasPermissions, isLoading, error, retry } =
    useSecurityTrimmedControl(checkOptions);

  React.useEffect(() => {
    if (!isLoading && hasPermissions !== undefined) {
      onPermissionsChecked?.(hasPermissions);
    }
  }, [hasPermissions, isLoading, onPermissionsChecked]);

  React.useEffect(() => {
    if (error) onError?.(error);
  }, [error, onError]);

  const rootClassName = [styles.root, className].filter(Boolean).join(" ");

  if (isLoading) {
    if (loadingControl !== undefined) {
      return (
        <Stack className={rootClassName} style={style}>
          {loadingControl}
        </Stack>
      );
    }

    if (!showLoadingAnimation) return null;

    return (
      <Stack
        alignItems="center"
        justifyContent="center"
        className={[rootClassName, styles.loading].filter(Boolean).join(" ")}
        style={style}
        role="status"
        aria-live="polite"
        aria-busy="true"
      >
        <Spinner
          size="small"
          label={loadingMessage ?? commonStrings.loading}
        />
      </Stack>
    );
  }

  if (error) {
    const content =
      typeof errorControl === "function"
        ? errorControl(error)
        : errorControl ?? (
            <MessageBar intent="error" layout="multiline">
              <MessageBarBody>
                <MessageBarTitle>{commonStrings.error}</MessageBarTitle>
                <TypographyControl fontSize="s" wrap>
                  {errorMessage ?? error.message}
                </TypographyControl>
              </MessageBarBody>
              <MessageBarActions
                containerAction={
                  <Button appearance="transparent" size="small" onClick={retry}>
                    {retryMessage ?? commonStrings.retry}
                  </Button>
                }
              />
            </MessageBar>
          );

    return (
      <Stack className={rootClassName} style={style} role="alert">
        {content}
      </Stack>
    );
  }

  if (!hasPermissions) {
    return noPermissionsControl === undefined ? null : (
      <Stack className={rootClassName} style={style}>
        {noPermissionsControl}
      </Stack>
    );
  }

  return (
    <Stack className={rootClassName} style={style}>
      {children}
    </Stack>
  );
};

SecurityTrimmedControl.displayName = "SecurityTrimmedControl";

