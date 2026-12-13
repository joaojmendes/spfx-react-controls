import React from "react";
import { Skeleton, SkeletonItem, tokens } from "@fluentui/react-components";
import { Stack } from "../Stack";

interface IMyLicensesSkeletonProps {
  /** Number of placeholder rows to render. Defaults to 6. */
  count?: number;
}

// Mirror the 5 default column widths: name, description, category, status, seats
const COLUMN_WIDTHS = [280, 230, 140, 100, 90];
const COL_GAP = 16;

/**
 * Animated skeleton for the MyLicenses list.
 * Mirrors the multi-column layout (License, Description, Category, Status, Seats).
 */
export const MyLicensesSkeleton: React.FC<IMyLicensesSkeletonProps> =
  React.memo(({ count = 6 }) => {
    const renderHeaderRow = (): JSX.Element => (
      <Stack
        direction="horizontal"
        alignItems="center"
        style={{
          padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
          borderBottom: `2px solid ${tokens.colorNeutralStroke1}`,
          backgroundColor: tokens.colorNeutralBackground2,
          gap: `${COL_GAP}px`,
        }}
      >
        {COLUMN_WIDTHS.map((w, i) => (
          <Skeleton
            key={i}
            appearance="opaque"
            style={{ width: w, height: 13, flexShrink: 0 }}
          >
            <SkeletonItem shape="rectangle" />
          </Skeleton>
        ))}
      </Stack>
    );

    const renderRow = (index: number): JSX.Element => (
      <Stack
        key={index}
        direction="horizontal"
        alignItems="center"
        style={{
          padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
          borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
          gap: `${COL_GAP}px`,
        }}
      >
        {COLUMN_WIDTHS.map((w, i) => (
          <Stack
            key={i}
            direction="horizontal"
            alignItems="center"
            style={{ width: w, flexShrink: 0, gap: "8px" }}
          >
            {i === 0 && (
              <Skeleton>
                <SkeletonItem shape="square" size={24} />
              </Skeleton>
            )}
            <Skeleton
              appearance="opaque"
              style={{
                width: i === 0 ? w - 32 : w * 0.55 + (index % 4) * 12,
                height: 13,
                borderRadius:
                  i === 3
                    ? tokens.borderRadiusCircular
                    : tokens.borderRadiusSmall,
              }}
            >
              <SkeletonItem shape="rectangle" />
            </Skeleton>
          </Stack>
        ))}
      </Stack>
    );

    return (
      <Stack
        style={{
          width: "100%",
          border: `1px solid ${tokens.colorNeutralStroke1}`,
          borderRadius: tokens.borderRadiusMedium,
          overflow: "hidden",
        }}
      >
        {renderHeaderRow()}
        {Array.from({ length: count }, (_, i) => renderRow(i))}
      </Stack>
    );
  });

MyLicensesSkeleton.displayName = "MyLicensesSkeleton";
