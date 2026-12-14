import * as React from "react";
import {
  MessageBar,
  MessageBarBody,
  Spinner,
} from "@fluentui/react-components";
import { Stack } from "../Stack";
import type { IPdfViewerStrings } from "../../localization/ILibraryStrings";

export const getPdfViewerStates = (
  strings: IPdfViewerStrings,
): {
  loading: React.ReactElement;
  error: React.ReactElement;
  noData: React.ReactElement;
} => ({
  loading: (
    <Stack
      direction="vertical"
      alignItems="center"
      justifyContent="center"
      gap="s"
      padding="xl"
    >
      <Spinner size="medium" label={strings.loading} />
    </Stack>
  ),
  error: (
    <MessageBar intent="error">
      <MessageBarBody>{strings.loadError}</MessageBarBody>
    </MessageBar>
  ),
  noData: (
    <MessageBar intent="info">
      <MessageBarBody>{strings.noFile}</MessageBarBody>
    </MessageBar>
  ),
});
