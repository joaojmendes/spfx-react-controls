import React from "react";
import { Card, Skeleton, SkeletonItem } from "@fluentui/react-components";
import { Stack } from "../Stack";

const TITLE_WIDTHS = [180, 220, 160, 200, 240];
const NOTES_WIDTHS = [280, 320, 260, 300, 340];
const BADGE_WIDTHS = [60, 80, 70, 55, 90];

interface ITaskCardSkeletonProps {
  count?: number;
}

export const TaskCardSkeleton: React.FC<ITaskCardSkeletonProps> = ({
  count = 5,
}) => {
  const items = Array.from({ length: count }, (_, i) => i);

  return (
    <>
      {items.map((i) => (
        <Card key={i} style={{ width: "100%" }}>
          <Skeleton>
            <Stack
              direction="vertical"
              gap="xs"
              paddingTop="xs"
              paddingBottom="xs"
            >
              {/* Row 1: circle + title + due date */}
              <Stack direction="horizontal" alignItems="center" gap="s">
                <SkeletonItem shape="circle" size={20} />
                <SkeletonItem
                  shape="rectangle"
                  style={{ width: TITLE_WIDTHS[i % 5], height: 14 }}
                />
                <SkeletonItem
                  shape="rectangle"
                  style={{ marginLeft: "auto", width: 55, height: 11 }}
                />
              </Stack>
              {/* Notes preview */}
              <SkeletonItem
                shape="rectangle"
                style={{ width: NOTES_WIDTHS[i % 5], height: 11 }}
              />
              {/* Row 3: avatars + badge */}
              <Stack direction="horizontal" alignItems="center" gap="xs">
                <SkeletonItem shape="circle" size={20} />
                <SkeletonItem shape="circle" size={20} />
                <SkeletonItem
                  shape="rectangle"
                  style={{
                    marginLeft: "auto",
                    width: BADGE_WIDTHS[i % 5],
                    height: 10,
                  }}
                />
              </Stack>
            </Stack>
          </Skeleton>
        </Card>
      ))}
    </>
  );
};

TaskCardSkeleton.displayName = "TaskCardSkeleton";
