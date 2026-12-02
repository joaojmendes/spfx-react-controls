import * as React from "react";
import { useDashboardStrings } from "../../hooks/useLocalizationStrings";
import BusinessReportIcon from "../svgImages/BusinessReportIcon";
import { Stack } from "../stack";
import { TypographyControl } from "../typographyControl";

export interface IDashboardEmptyStateProps {
  height?: React.CSSProperties["height"];
}

export const DashboardEmptyState: React.FC<
  IDashboardEmptyStateProps
> = ({ height = "100%" }) => {
  const strings = useDashboardStrings();

  return (
    <Stack
      width="100%"
      height={height}
      direction="vertical"
      alignItems="center"
      justifyContent="center"
      gap="m"
      padding="l"
    >
      <BusinessReportIcon width={200} height={200} />
      <TypographyControl
        fontSize="l"
        fontWeight="semibold"
      >
        {strings.noDashboardsAvailable}
      </TypographyControl>
    </Stack>
  );
};

DashboardEmptyState.displayName = "DashboardEmptyState";

