import React from "react";
import {
  Card,
  Divider,
  Skeleton,
  SkeletonItem,
} from "@fluentui/react-components";
import { Stack } from "../Stack";
import { useMyTeamStyles } from "./useMyTeamStyles";

interface IMyTeamSkeletonProps {
  /** Number of member-card skeletons in the direct-reports grid (default: 6) */
  count?: number;
}

const renderSkeletonMemberCard = (
  key: number,
  avatarSize: 40 | 56,
  nameWidth: number,
  titleWidth: number,
): React.ReactNode => (
  <Card key={key}>
    <Skeleton>
      <Stack direction="horizontal" alignItems="center" gap="12px">
        <SkeletonItem
          shape="circle"
          size={avatarSize}
          style={{ flexShrink: 0 }}
        />
        <Stack gap="6px" style={{ flex: 1, minWidth: 0 }}>
          <SkeletonItem
            shape="rectangle"
            style={{ width: nameWidth, height: 14 }}
          />
          <SkeletonItem
            shape="rectangle"
            style={{ width: titleWidth, height: 12 }}
          />
        </Stack>
      </Stack>
    </Skeleton>
  </Card>
);

const MyTeamSkeletonComponent: React.FC<IMyTeamSkeletonProps> = ({
  count = 6,
}) => {
  const styles = useMyTeamStyles();

  return (
    <Stack className={styles.skeletonRoot} padding="m" gap="m">
      {/* Current user skeleton */}
      <Stack alignItems="center">
        <div className={styles.skeletonCurrentUserCard}>
          {renderSkeletonMemberCard(-1, 56, 150, 180)}
        </div>
      </Stack>

      <Divider className={styles.divider} />

      {/* Peers section header */}
      <Skeleton>
        <SkeletonItem shape="rectangle" style={{ width: 160, height: 14 }} />
      </Skeleton>

      {/* Peers grid */}
      <div className={styles.grid}>
        {Array.from({ length: 3 }).map((_, i) =>
          renderSkeletonMemberCard(i, 40, 110, 140),
        )}
      </div>

      <Divider className={styles.divider} />

      {/* Direct reports section header */}
      <Skeleton>
        <SkeletonItem shape="rectangle" style={{ width: 200, height: 14 }} />
      </Skeleton>

      {/* Direct reports grid */}
      <div className={styles.grid}>
        {Array.from({ length: count }).map((_, i) =>
          renderSkeletonMemberCard(i + 100, 40, 110, 140),
        )}
      </div>
    </Stack>
  );
};

MyTeamSkeletonComponent.displayName = "MyTeamSkeleton";
export const MyTeamSkeleton = React.memo(MyTeamSkeletonComponent);
