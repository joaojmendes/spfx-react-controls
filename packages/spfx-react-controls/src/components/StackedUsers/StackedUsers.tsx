import {
  Button,
  Popover,
  PopoverSurface,
  PopoverTrigger,
} from "@fluentui/react-components";
import React, { useMemo } from "react";

import { IStackedUsersProps } from "./IStackedUsersProps";
import { Stack as Stack } from "../Stack";
import { UserCard } from "../UserCard/UserCard";
import { useStackedUsersStyles } from "./useStackedUsersStyles";
import { useLogging } from "../../hooks/useLogging";
import { useCommonStrings } from "../../hooks/useLocalizationStrings";
import { useSPFxContext } from "../../spfx/useSPFxContext";

/**
 * StackedUsers Component
 *
 * A component that displays user  in a stacked layout similar to AvatarGroup (FUI 9),
 * with popover functionality for overflow users. Uses the existing UserCard component
 * for consistent styling and behavior.
 */
export const StackedUsers: React.FC<IStackedUsersProps> = ({
  users,
  maxVisible = 5,
  avatarSize = 32,
  showHoverCard = true,
  context: providedContext,
  className,
  layout = "stack",
  overflowText,
}) => {
  const styles = useStackedUsersStyles();
  const { warn } = useLogging();
  const commonStrings = useCommonStrings();
  const contextFromProvider = useSPFxContext();
  const context = providedContext ?? contextFromProvider;

  // Split users into visible and overflow arrays
  const { visibleUsers, overflowUsers } = useMemo(() => {
    if (!users || users.length === 0) {
      return { visibleUsers: [], overflowUsers: [] };
    }

    const visible = users.slice(0, maxVisible);
    const overflow = users.slice(maxVisible);

    return {
      visibleUsers: visible,
      overflowUsers: overflow,
    };
  }, [users, maxVisible]);

  // Generate overflow text
  const displayOverflowText = useMemo(() => {
    if (overflowText) return overflowText;
    return `+${overflowUsers.length}`;
  }, [overflowText, overflowUsers.length]);

  // Don't render if no users
  if (!users || users.length === 0) {
    return null;
  }

  /*
   * A user object carrying profile data renders without Graph, so the SPFx
   * context is only required for users that must be resolved by id.
   */
  const needsGraph = users.some((user) => !user.displayName);
  if (!context && needsGraph) {
    warn("StackedUsers: context is required to display user cards");
    return null;
  }

  return (
    <Stack
      direction="horizontal"
      alignItems="start"
      gap={layout === "stack" ? "4px" : "12px"}
      className={`${layout === "stack" ? styles.stackLayout : styles.spreadLayout} ${className || ""}`}
    >
      {/* Render visible users */}
      {visibleUsers.map((user, index) => (
        <div
          key={`user-${user.id || index}`}
          className={styles.userCardWrapper}
        >
          <UserCard
            userId={user.id}
            user={user}
            avatarSize={avatarSize}
            showHoverCard={showHoverCard ?? true}
            context={context}
            avatarOnly={true} // Show only avatar in stacked layout
          />
        </div>
      ))}

      {/* Render overflow button with popover if there are overflow users */}
      {overflowUsers.length > 0 && (
        <Popover withArrow>
          <PopoverTrigger disableButtonEnhancement>
            <Button
              className={styles.overflowButton}
              aria-label={commonStrings.showMoreUsers.replace(
                "{0}",
                String(overflowUsers.length),
              )}
              style={{
                width: `${avatarSize}px`,
                height: `${avatarSize}px`,
                fontSize: avatarSize > 40 ? "14px" : "12px",
              }}
              appearance="subtle"
            >
              {displayOverflowText}
            </Button>
          </PopoverTrigger>

          <PopoverSurface className={styles.popover}>
            <div className={styles.popoverUserList}>
              {overflowUsers.map((user, index) => (
                <div
                  key={`overflow-user-${user.id || index}`}
                  className={styles.popoverUserCard}
                >
                  <UserCard
                    userId={user.id}
                    user={user}
                    avatarSize={32} // Fixed size for popover
                    showHoverCard={showHoverCard ?? true}
                    context={context}
                    textPosition="after" // Show text in popover
                    avatarOnly={false} // Show full info in popover
                  />
                </div>
              ))}
            </div>
          </PopoverSurface>
        </Popover>
      )}
    </Stack>
  );
};

export default StackedUsers;
