import React from "react";
import { Skeleton, SkeletonItem, tokens } from "@fluentui/react-components";
import { Stack } from "../Stack";

/**
 * Skeleton loader for the UserGroups grid.
 * Mimics the three-column layout: Group (avatar + name), Group Type, Email.
 */
export const UserGroupsSkeleton: React.FC<{ count?: number }> = React.memo(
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
          <div style={{ width: 250, minWidth: 250 }}>
            <Skeleton>
              <SkeletonItem style={{ width: 80 }} size={16} />
            </Skeleton>
          </div>
          <div style={{ width: 200, minWidth: 150 }}>
            <Skeleton>
              <SkeletonItem style={{ width: 100 }} size={16} />
            </Skeleton>
          </div>
          <div style={{ flex: 1, minWidth: 200 }}>
            <Skeleton>
              <SkeletonItem style={{ width: 60 }} size={16} />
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
              {/* Group column — avatar + name */}
              <Stack
                direction="horizontal"
                alignItems="center"
                gap="s"
                style={{ width: 250, minWidth: 250 }}
              >
                <Skeleton>
                  <SkeletonItem shape="square" size={32} />
                </Skeleton>
                <Skeleton style={{ flex: 1 }}>
                  <SkeletonItem style={{ width: "70%" }} />
                </Skeleton>
              </Stack>

              {/* Group type column */}
              <div style={{ width: 200, minWidth: 150 }}>
                <Skeleton>
                  <SkeletonItem style={{ width: "60%" }} />
                </Skeleton>
              </div>

              {/* Email column */}
              <div style={{ flex: 1, minWidth: 200 }}>
                <Skeleton>
                  <SkeletonItem style={{ width: "80%" }} />
                </Skeleton>
              </div>
            </Stack>
          ))}
        </Stack>
      </Stack>
    );
  },
);

UserGroupsSkeleton.displayName = "UserGroupsSkeleton";
