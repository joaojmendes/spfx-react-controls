import React, { useCallback, useMemo } from "react";
import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  Badge,
  Button,
  Card,
  tokens,
} from "@fluentui/react-components";
import { DoughnutChart } from "@spteck/fluentui-react-charts";
import {
  ChartMultiple24Regular,
  Cloud24Regular,
  Folder24Regular,
  Info24Regular,
} from "@fluentui/react-icons";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { ShowMessage } from "../ShowMessage";
import { EMessageType } from "../../constants/EMessageTypes";
import { CloudDriveSkeleton } from "./CloudDriveSkeleton";
import { useCloudDriveStyles } from "./useCloudDriveStyles";
import type { ICloudDriveProps } from "./ICloudDriveProps";
import {
  useCloudDriveStrings,
  useCommonStrings,
} from "../../hooks/useLocalizationStrings";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatBytes(bytes: number): string {
  if (!bytes || bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${units[i]}`;
}

function storagePercentage(used: number, total: number): number {
  if (!total) return 0;
  return Math.min(100, Math.round((used / total) * 100));
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * Standalone, data-agnostic component that displays cloud storage information
 * for any provider (OneDrive, Google Drive, Dropbox, Box, etc.).
 * All data-fetching is the consumer's responsibility.
 */
export const CloudDrive: React.FC<ICloudDriveProps> = React.memo((props) => {
  const {
    driveInfo,
    isLoading = false,
    error,
    onRetry,
    onOpen,
    openLabel,
    theme,
    className,
  } = props;

  const styles = useCloudDriveStyles();
  const strings = useCloudDriveStrings();
  const commonStrings = useCommonStrings();
  const resolvedOpenLabel = openLabel ?? strings.openDrive;

  const percentUsed = useMemo(
    () =>
      driveInfo?.quota
        ? storagePercentage(driveInfo.quota.used, driveInfo.quota.total)
        : 0,
    [driveInfo],
  );

  const barColor = useMemo(() => {
    if (percentUsed > 90) return tokens.colorPaletteRedBackground3;
    if (percentUsed > 70) return tokens.colorPaletteYellowBackground3;
    return tokens.colorBrandBackground;
  }, [percentUsed]);

  type StoragePoint = { category: string; valueGB: number };

  const donutChartData = useMemo<
    { label: string; data: StoragePoint[] }[] | null
  >(() => {
    if (!driveInfo?.quota) return null;
    const usedGB = Math.round(driveInfo.quota.used / 1024 ** 3);
    const remainingGB = Math.round(driveInfo.quota.remaining / 1024 ** 3);
    return [
      {
        label: strings.storageGB,
        data: [
          { category: strings.used, valueGB: usedGB },
          { category: strings.available, valueGB: remainingGB },
        ],
      },
    ];
  }, [driveInfo, strings.available, strings.storageGB, strings.used]);

  const handleOpen = useCallback(() => {
    if (onOpen) {
      onOpen();
    } else if (driveInfo?.webUrl) {
      window.open(driveInfo.webUrl, "_blank", "noopener,noreferrer");
    }
  }, [onOpen, driveInfo]);

  // --- Error state ---
  if (error) {
    return (
      <Stack
        className={className}
        height="100%"
        overflow="hidden"
        justifyContent="center"
        alignItems="center"
        padding="l"
        gap="m"
      >
        <ShowMessage message={error} messageType={EMessageType.ERROR} />
        {onRetry && (
          <Button appearance="primary" onClick={onRetry}>
            {commonStrings.retry}
          </Button>
        )}
      </Stack>
    );
  }

  // --- Loading state ---
  if (isLoading && !driveInfo) {
    return <CloudDriveSkeleton className={className} />;
  }

  // --- Empty state ---
  if (!driveInfo) {
    return (
      <Stack className={className} height="100%" overflow="hidden" padding="l">
        <ShowMessage
          message={strings.noDriveInformation}
          messageType={EMessageType.INFO}
        />
      </Stack>
    );
  }

  // --- Normal state ---
  return (
    <Stack className={className} height="100%" overflow="hidden">
      <Stack className={styles.scroll} gap="l">
        {/* Header card */}
        <Card style={{ padding: tokens.spacingVerticalL }}>
          <Stack gap="m">
            <Stack direction="horizontal" alignItems="center" gap="m">
              <Cloud24Regular
                style={{
                  width: 48,
                  height: 48,
                  color: tokens.colorBrandForeground2,
                }}
              />
              <Stack gap="xxs">
                <TypographyControl fontSize="l" fontWeight="semibold">
                  {driveInfo.name}
                </TypographyControl>
                <TypographyControl
                  fontSize="xs"
                  color={tokens.colorNeutralForeground3}
                >
                  {driveInfo.owner?.user?.displayName ?? strings.personalDrive}
                </TypographyControl>
              </Stack>
            </Stack>

            <Button
              appearance="primary"
              size="large"
              onClick={handleOpen}
              disabled={!driveInfo.webUrl && !onOpen}
              style={{ marginTop: tokens.spacingVerticalS }}
            >
              {resolvedOpenLabel}
            </Button>
          </Stack>
        </Card>

        {/* Storage info card */}
        {driveInfo.quota && (
          <Card style={{ padding: tokens.spacingVerticalL }}>
            <Stack gap="l">
              <Stack direction="horizontal" alignItems="center" gap="s">
                <Folder24Regular />
                <TypographyControl fontSize="s" fontWeight="semibold">
                  {strings.storageInformation}
                </TypographyControl>
              </Stack>

              {/* Progress bar */}
              <Stack gap="s">
                <div className={styles.storageBarTrack}>
                  <div
                    style={{
                      width: `${percentUsed}%`,
                      height: "100%",
                      backgroundColor: barColor,
                      transition: "width 0.3s ease",
                    }}
                  />
                </div>
                <Stack direction="horizontal" justifyContent="space-between">
                  <TypographyControl fontSize="xs">
                    {percentUsed}% {strings.percentUsed}
                  </TypographyControl>
                  <TypographyControl fontSize="xs">
                    {formatBytes(driveInfo.quota.used)} {strings.of}{" "}
                    {formatBytes(driveInfo.quota.total)}
                  </TypographyControl>
                </Stack>
              </Stack>

              {/* Detail rows */}
              <Stack gap="s">
                <Stack direction="horizontal" justifyContent="space-between">
                  <TypographyControl fontSize="s">
                    {strings.used}:
                  </TypographyControl>
                  <Badge appearance="tint" color="brand">
                    {formatBytes(driveInfo.quota.used)}
                  </Badge>
                </Stack>
                <Stack direction="horizontal" justifyContent="space-between">
                  <TypographyControl fontSize="s">
                    {strings.available}:
                  </TypographyControl>
                  <Badge appearance="tint" color="success">
                    {formatBytes(driveInfo.quota.remaining)}
                  </Badge>
                </Stack>
                <Stack direction="horizontal" justifyContent="space-between">
                  <TypographyControl fontSize="s">
                    {strings.deleted}:
                  </TypographyControl>
                  <Badge appearance="tint" color="warning">
                    {formatBytes(driveInfo.quota.deleted)}
                  </Badge>
                </Stack>
                <Stack direction="horizontal" justifyContent="space-between">
                  <TypographyControl fontSize="s">
                    {strings.state}:
                  </TypographyControl>
                  <Badge
                    appearance="outline"
                    color={
                      driveInfo.quota.state === "normal" ? "success" : "warning"
                    }
                  >
                    {driveInfo.quota.state ?? "normal"}
                  </Badge>
                </Stack>
              </Stack>
            </Stack>
          </Card>
        )}

        {/* Storage chart card */}
        {donutChartData && (
          <Card style={{ padding: tokens.spacingVerticalL }}>
            <Stack gap="l">
              <Stack direction="horizontal" alignItems="center" gap="s">
                <ChartMultiple24Regular />
                <TypographyControl fontSize="s" fontWeight="semibold">
                  {strings.storageDistributionGB}
                </TypographyControl>
              </Stack>
              <div style={{ height: 300, width: "100%" }}>
                <DoughnutChart
                  data={donutChartData}
                  getLabel={(d) => d.category}
                  getValue={(d) => d.valueGB}
                  title={strings.storageOverviewGB}
                  showDataLabels
                  paletteId={2}
                  theme={theme}
                />
              </div>
            </Stack>
          </Card>
        )}

        {/* Drive details accordion */}
        <Accordion collapsible>
          <AccordionItem value="details">
            <AccordionHeader
              icon={<Info24Regular />}
              expandIconPosition="end"
              size="large"
            >
              <TypographyControl fontSize="s" fontWeight="semibold">
                {strings.driveDetails}
              </TypographyControl>
            </AccordionHeader>
            <AccordionPanel>
              <Card style={{ padding: tokens.spacingVerticalM }}>
                <Stack gap="s">
                  {driveInfo.provider && (
                    <Stack
                      direction="horizontal"
                      justifyContent="space-between"
                    >
                      <TypographyControl fontSize="s">
                        {strings.provider}:
                      </TypographyControl>
                      <Badge appearance="outline" color="brand">
                        {driveInfo.provider}
                      </Badge>
                    </Stack>
                  )}
                  <Stack direction="horizontal" justifyContent="space-between">
                    <TypographyControl fontSize="s">
                      {strings.driveType}:
                    </TypographyControl>
                    <Badge appearance="outline" color="informative">
                      {driveInfo.driveType}
                    </Badge>
                  </Stack>
                  {driveInfo.owner?.user?.email && (
                    <Stack
                      direction="horizontal"
                      justifyContent="space-between"
                    >
                      <TypographyControl fontSize="s">
                        {strings.owner}:
                      </TypographyControl>
                      <TypographyControl fontSize="xs">
                        {driveInfo.owner.user.email}
                      </TypographyControl>
                    </Stack>
                  )}
                  {driveInfo.createdDateTime && (
                    <Stack
                      direction="horizontal"
                      justifyContent="space-between"
                    >
                      <TypographyControl fontSize="s">
                        {strings.created}:
                      </TypographyControl>
                      <TypographyControl fontSize="xs">
                        {new Date(
                          driveInfo.createdDateTime,
                        ).toLocaleDateString()}
                      </TypographyControl>
                    </Stack>
                  )}
                  {driveInfo.lastModifiedDateTime && (
                    <Stack
                      direction="horizontal"
                      justifyContent="space-between"
                    >
                      <TypographyControl fontSize="s">
                        {strings.lastModified}:
                      </TypographyControl>
                      <TypographyControl fontSize="xs">
                        {new Date(
                          driveInfo.lastModifiedDateTime,
                        ).toLocaleDateString()}
                      </TypographyControl>
                    </Stack>
                  )}
                </Stack>
              </Card>
            </AccordionPanel>
          </AccordionItem>
        </Accordion>
      </Stack>
    </Stack>
  );
});

CloudDrive.displayName = "CloudDrive";
