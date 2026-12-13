import React from "react";
import { Avatar, Tooltip } from "@fluentui/react-components";
import { Stack } from "../Stack";
import { UserCard } from "../UserCard";
import { useSPFxContext } from "../../spfx/useSPFxContext";
import type { IMemberCardHeaderProps } from "./IMemberCardHeaderProps";
import { TypographyControl } from "../TypographyControl";

export const MemberCardHeader: React.FC<IMemberCardHeaderProps> = ({
  userId,
  displayName,
  jobTitle,
  avatarSize = 48,
  countLabel,
}) => {
  const context = useSPFxContext();

  return (
    <Stack direction="horizontal" alignItems="center" gap="16px">
      {context ? (
        <UserCard
          userId={userId}
          context={context}
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          avatarSize={avatarSize as any}
          showHoverCard={false}
          avatarOnly={true}
        />
      ) : (
        <Avatar
          name={displayName}
          color="colorful"
          size={
            avatarSize as
              | 16
              | 20
              | 24
              | 28
              | 32
              | 36
              | 40
              | 48
              | 56
              | 64
              | 72
              | 96
              | 120
              | 128
          }
        />
      )}
      <Stack>
        <Tooltip content={displayName ?? ""} relationship="label">
          <Stack direction="horizontal" alignItems="center" gap="4px">
            <TypographyControl
              fontWeight="semibold"
              block
              numberOfLines={1}
              truncate
            >
              {displayName ?? "N/A"}
            </TypographyControl>
            {countLabel && (
              <TypographyControl
                fontWeight="semibold"
                color="colorBrandForeground1"
              >
                {countLabel}
              </TypographyControl>
            )}
          </Stack>
        </Tooltip>
        {jobTitle && (
          <Tooltip content={jobTitle} relationship="label">
            <TypographyControl
              fontSize="xs"
              color="colorNeutralForeground3"
              block
              numberOfLines={2}
              truncate
            >
              {jobTitle}
            </TypographyControl>
          </Tooltip>
        )}
      </Stack>
    </Stack>
  );
};

MemberCardHeader.displayName = "MemberCardHeader";
