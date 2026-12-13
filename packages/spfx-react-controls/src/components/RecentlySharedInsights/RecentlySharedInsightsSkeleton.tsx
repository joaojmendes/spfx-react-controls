import React from "react";
import {
  Card,
  CardHeader,
  Skeleton,
  SkeletonItem,
  tokens,
} from "@fluentui/react-components";
import { Stack } from "../Stack";

interface IRecentlySharedInsightsSkeletonProps {
  /** Number of skeleton cards to display. @default 6 */
  count?: number;
}

const TITLE_WIDTHS = [180, 220, 160, 200, 140, 190];
const SUB_WIDTHS = [130, 150, 120, 160, 110, 145];

export const RecentlySharedInsightsSkeleton: React.FC<IRecentlySharedInsightsSkeletonProps> =
  React.memo(({ count = 6 }) => {
    return (
      <Stack gap="s">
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
                <Skeleton
                  appearance="opaque"
                  style={{
                    width: `${SUB_WIDTHS[index % SUB_WIDTHS.length]}px`,
                    height: "14px",
                  }}
                >
                  <SkeletonItem shape="rectangle" />
                </Skeleton>
              }
            />
          </Card>
        ))}
      </Stack>
    );
  });

RecentlySharedInsightsSkeleton.displayName = "RecentlySharedInsightsSkeleton";
