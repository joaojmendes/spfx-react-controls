import React from "react";
import { Card, Skeleton, SkeletonItem } from "@fluentui/react-components";
import { Stack } from "../Stack";

const SENDER_WIDTHS = [120, 100, 140, 90, 115];
const SUBJECT_WIDTHS = [200, 260, 180, 240, 220];
const PREVIEW_WIDTHS_1 = [320, 280, 350, 300, 260];
const PREVIEW_WIDTHS_2 = [200, 240, 180, 220, 160];

interface IEmailCardSkeletonProps {
  count?: number;
}

export const EmailCardSkeleton: React.FC<IEmailCardSkeletonProps> = ({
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
              {/* Sender row: avatar + name + date placeholder */}
              <Stack direction="horizontal" alignItems="center" gap="s">
                <SkeletonItem shape="circle" size={28} />
                <SkeletonItem
                  shape="rectangle"
                  style={{ width: SENDER_WIDTHS[i % 5], height: 13 }}
                />
                <SkeletonItem
                  shape="rectangle"
                  style={{ marginLeft: "auto", width: 50, height: 11 }}
                />
              </Stack>
              {/* Subject */}
              <SkeletonItem
                shape="rectangle"
                style={{ width: SUBJECT_WIDTHS[i % 5], height: 15 }}
              />
              {/* Preview line 1 */}
              <SkeletonItem
                shape="rectangle"
                style={{ width: PREVIEW_WIDTHS_1[i % 5], height: 11 }}
              />
              {/* Preview line 2 */}
              <SkeletonItem
                shape="rectangle"
                style={{ width: PREVIEW_WIDTHS_2[i % 5], height: 11 }}
              />
            </Stack>
          </Skeleton>
        </Card>
      ))}
    </>
  );
};

EmailCardSkeleton.displayName = "EmailCardSkeleton";
