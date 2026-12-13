import React from "react";
import { Skeleton, SkeletonItem, tokens } from "@fluentui/react-components";
import { Stack } from "../Stack";

/**
 * Skeleton loader for the Teams grid.
 * Mimics the two-column layout: Team (avatar + name + description) and Visibility.
 */
export const TeamsSkeleton: React.FC<{ count?: number }> = React.memo(
  ({ count = 8 }) => {
    return (
      <Stack
        paddingTop="m"
        paddingBottom="m"
        paddingLeft="m"
        paddingRight="m"
        gap="0px"
      >
        {/* Header row */}
        <Stack
          direction="horizontal"
          alignItems="center"
          gap="l"
          paddingBottom="s"
          style={{
            borderBottom: `1px solid ${tokens.colorNeutralStroke1}`,
            marginBottom: tokens.spacingVerticalM,
          }}
        >
          <div style={{ width: 300, minWidth: 250 }}>
            <Skeleton>
              <SkeletonItem style={{ width: 90 }} size={16} />
            </Skeleton>
          </div>
          <div style={{ width: 140, minWidth: 100 }}>
            <Skeleton>
              <SkeletonItem style={{ width: 70 }} size={16} />
            </Skeleton>
          </div>
        </Stack>

        {/* Data rows */}
        <Stack gap="xxs">
          {Array.from({ length: count }).map((_, index) => (
            <Stack
              key={index}
              direction="horizontal"
              alignItems="center"
              gap="l"
              paddingTop="s"
              paddingBottom="s"
              style={{
                borderBottom: `1px solid ${tokens.colorNeutralBackground3}`,
              }}
            >
              {/* Team column — avatar + name + description */}
              <Stack
                direction="horizontal"
                alignItems="center"
                gap="s"
                style={{ width: 300, minWidth: 250 }}
              >
                <Skeleton>
                  <SkeletonItem shape="circle" size={32} />
                </Skeleton>
                <Stack gap="xxs" style={{ flex: 1, minWidth: 0 }}>
                  <Skeleton>
                    <SkeletonItem style={{ width: "65%" }} size={16} />
                  </Skeleton>
                  <Skeleton>
                    <SkeletonItem style={{ width: "80%" }} size={12} />
                  </Skeleton>
                </Stack>
              </Stack>

              {/* Visibility column */}
              <div style={{ width: 140, minWidth: 100 }}>
                <Skeleton>
                  <SkeletonItem style={{ width: 60 }} size={20} />
                </Skeleton>
              </div>
            </Stack>
          ))}
        </Stack>
      </Stack>
    );
  },
);

TeamsSkeleton.displayName = "TeamsSkeleton";
