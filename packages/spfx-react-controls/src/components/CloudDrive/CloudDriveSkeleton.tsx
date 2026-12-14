import React from "react";
import {
  Card,
  Skeleton,
  SkeletonItem,
  tokens,
} from "@fluentui/react-components";
import { Stack } from "../Stack";
import { useCloudDriveStyles } from "./useCloudDriveStyles";

export interface ICloudDriveSkeletonProps {
  className?: string;
}

/**
 * Skeleton loader for the CloudDrive component.
 * Mirrors the three-card layout: header, storage info, drive details.
 */
export const CloudDriveSkeleton: React.FC<ICloudDriveSkeletonProps> =
  React.memo(({ className }) => {
    const styles = useCloudDriveStyles();

    return (
      <Stack className={className} height="100%" overflow="hidden">
        <Stack className={styles.scroll} gap="l">
          {/* Header card skeleton */}
          <Card style={{ padding: tokens.spacingVerticalL }}>
            <Stack gap="m">
              <Stack direction="horizontal" alignItems="center" gap="m">
                <Skeleton>
                  <SkeletonItem shape="circle" size={48} />
                </Skeleton>
                <Stack gap="xs" style={{ flex: 1 }}>
                  <Skeleton>
                    <SkeletonItem
                      shape="rectangle"
                      style={{ width: 200, height: 24 }}
                    />
                  </Skeleton>
                  <Skeleton>
                    <SkeletonItem
                      shape="rectangle"
                      style={{ width: 150, height: 16 }}
                    />
                  </Skeleton>
                </Stack>
              </Stack>
              <Skeleton>
                <SkeletonItem
                  shape="rectangle"
                  style={{
                    width: "100%",
                    height: 40,
                    borderRadius: tokens.borderRadiusMedium,
                  }}
                />
              </Skeleton>
            </Stack>
          </Card>

          {/* Storage info card skeleton */}
          <Card style={{ padding: tokens.spacingVerticalL }}>
            <Stack gap="l">
              <Stack direction="horizontal" alignItems="center" gap="s">
                <Skeleton>
                  <SkeletonItem shape="circle" size={20} />
                </Skeleton>
                <Skeleton>
                  <SkeletonItem
                    shape="rectangle"
                    style={{ width: 160, height: 20 }}
                  />
                </Skeleton>
              </Stack>

              <Stack gap="s">
                <Skeleton>
                  <SkeletonItem
                    shape="rectangle"
                    style={{
                      width: "100%",
                      height: 12,
                      borderRadius: tokens.borderRadiusMedium,
                    }}
                  />
                </Skeleton>
                <Stack direction="horizontal" justifyContent="space-between">
                  <Skeleton>
                    <SkeletonItem
                      shape="rectangle"
                      style={{ width: 60, height: 14 }}
                    />
                  </Skeleton>
                  <Skeleton>
                    <SkeletonItem
                      shape="rectangle"
                      style={{ width: 120, height: 14 }}
                    />
                  </Skeleton>
                </Stack>
              </Stack>

              <Stack gap="s">
                {[0, 1, 2, 3].map((i) => (
                  <Stack
                    key={i}
                    direction="horizontal"
                    justifyContent="space-between"
                  >
                    <Skeleton>
                      <SkeletonItem
                        shape="rectangle"
                        style={{ width: 80, height: 20 }}
                      />
                    </Skeleton>
                    <Skeleton>
                      <SkeletonItem
                        shape="rectangle"
                        style={{
                          width: 70,
                          height: 24,
                          borderRadius: tokens.borderRadiusMedium,
                        }}
                      />
                    </Skeleton>
                  </Stack>
                ))}
              </Stack>
            </Stack>
          </Card>

          {/* Drive details card skeleton */}
          <Card style={{ padding: tokens.spacingVerticalL }}>
            <Stack gap="m">
              <Stack direction="horizontal" alignItems="center" gap="s">
                <Skeleton>
                  <SkeletonItem shape="circle" size={20} />
                </Skeleton>
                <Skeleton>
                  <SkeletonItem
                    shape="rectangle"
                    style={{ width: 120, height: 20 }}
                  />
                </Skeleton>
              </Stack>
              <Stack gap="s">
                {[0, 1, 2, 3].map((i) => (
                  <Stack
                    key={i}
                    direction="horizontal"
                    justifyContent="space-between"
                  >
                    <Skeleton>
                      <SkeletonItem
                        shape="rectangle"
                        style={{ width: 100, height: 20 }}
                      />
                    </Skeleton>
                    <Skeleton>
                      <SkeletonItem
                        shape="rectangle"
                        style={{ width: i === 0 ? 70 : 140, height: 18 }}
                      />
                    </Skeleton>
                  </Stack>
                ))}
              </Stack>
            </Stack>
          </Card>
        </Stack>
      </Stack>
    );
  });

CloudDriveSkeleton.displayName = "CloudDriveSkeleton";
