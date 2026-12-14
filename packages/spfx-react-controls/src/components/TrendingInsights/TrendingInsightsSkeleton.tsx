import React from "react";
import {
  Card,
  CardHeader,
  Skeleton,
  SkeletonItem,
  tokens,
} from "@fluentui/react-components";
import { Stack } from "../Stack";

interface ITrendingInsightsSkeletonProps {
  /** Number of skeleton cards to display. @default 6 */
  count?: number;
}

const TITLE_WIDTHS = [180, 220, 160, 200, 140, 190];
const SUB_WIDTHS = [130, 150, 120, 160, 110, 145];

export const TrendingInsightsSkeleton: React.FC<ITrendingInsightsSkeletonProps> =
  React.memo(({ count = 6 }) => {
    return (
      <>
        {/* Header skeleton */}
        <Stack
          direction="horizontal"
          justifyContent="space-between"
          alignItems="center"
          paddingTop="m"
          paddingRight="m"
          paddingLeft="m"
          paddingBottom="m"
        >
          <Skeleton
            appearance="opaque"
            style={{ width: "120px", height: "20px" }}
          >
            <SkeletonItem shape="rectangle" />
          </Skeleton>
          <Skeleton
            appearance="opaque"
            style={{
              width: "80px",
              height: "32px",
              borderRadius: tokens.borderRadiusMedium,
            }}
          >
            <SkeletonItem shape="rectangle" />
          </Skeleton>
        </Stack>

        {/* Card skeletons */}
        <Stack gap="s" paddingRight="m" paddingLeft="m" paddingBottom="m">
          {Array.from({ length: count }, (_, index) => (
            <Card
              key={index}
              style={{
                border: `1px solid ${tokens.colorNeutralStroke1}`,
                borderRadius: tokens.borderRadiusMedium,
              }}
            >
              <CardHeader
                image={
                  <Skeleton>
                    <SkeletonItem shape="square" size={32} />
                  </Skeleton>
                }
                header={
                  <Skeleton
                    appearance="opaque"
                    style={{
                      width: `${TITLE_WIDTHS[index % TITLE_WIDTHS.length]}px`,
                      height: "16px",
                    }}
                  >
                    <SkeletonItem shape="rectangle" />
                  </Skeleton>
                }
                description={
                  <Stack gap="4px">
                    <Skeleton
                      appearance="opaque"
                      style={{
                        width: `${SUB_WIDTHS[index % SUB_WIDTHS.length]}px`,
                        height: "14px",
                      }}
                    >
                      <SkeletonItem shape="rectangle" />
                    </Skeleton>
                    <Skeleton
                      appearance="opaque"
                      style={{
                        width: `${SUB_WIDTHS[(index + 2) % SUB_WIDTHS.length]}px`,
                        height: "14px",
                      }}
                    >
                      <SkeletonItem shape="rectangle" />
                    </Skeleton>
                  </Stack>
                }
              />
            </Card>
          ))}
        </Stack>
      </>
    );
  });

TrendingInsightsSkeleton.displayName = "TrendingInsightsSkeleton";
