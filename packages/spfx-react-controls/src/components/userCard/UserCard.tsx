import {
  Avatar,
  Body1Strong,
  Persona,
  mergeClasses,
} from "@fluentui/react-components";
import React, { useMemo } from "react";

import { IUserCardProps } from "./IUserCardProps";
import { LivePersona } from "../LivePersona";
import { useUserCardStyles } from "./useUserCardStyles";
import { useUserProfile } from "./useUserProfile";
import { useUserCardStrings } from "../../localization";

const UserCardComponent: React.FC<IUserCardProps> = ({
  userId,
  user: providedUser,
  avatarSize = 32,
  showHoverCard = true,
  context,
  textPosition = "after",
  className,
  avatarOnly = false,
  secondaryText,
  tertiaryText,
  quaternaryText,
  initials,
}) => {
  const styles = useUserCardStyles();
  const strings = useUserCardStrings();

  /*
   * `user` is the documented escape hatch for hosts that already hold the
   * profile: when supplied, no Graph request is issued at all.
   */
  const { user: fetchedUser } = useUserProfile(
    providedUser ? undefined : userId,
    context,
  );
  const user = providedUser ?? fetchedUser;

  const presenceInfo = useMemo(() => {
    const availability = user?.presence?.availability?.toLowerCase();

    const activity = user?.presence?.activity?.toLowerCase();

    switch (availability) {
      case "available":
        return {
          status: "available" as const,
          text: strings.available,
          outOfOffice: false,
        };

      case "availableidle":
        return {
          status: "available" as const,
          text: strings.availableIdle,
          outOfOffice: false,
        };

      case "away":
        return {
          status: "away" as const,
          text: strings.away,
          outOfOffice: false,
        };

      case "busy":
        return {
          status: "busy" as const,
          text: strings.busy,
          outOfOffice: false,
        };

      case "busyidle":
        return {
          status: "busy" as const,
          text: strings.busyIdle,
          outOfOffice: false,
        };

      case "donotdisturb":
        return {
          status: "do-not-disturb" as const,
          text: strings.doNotDisturb,
          outOfOffice: false,
        };

      case "berightback":
        return {
          status: "away" as const,
          text: strings.beRightBack,
          outOfOffice: false,
        };

      case "invisible":
        return {
          status: "offline" as const,
          text: strings.appearOffline,
          outOfOffice: false,
        };

      case "presenceunknown":
        return {
          status: "unknown" as const,
          text: strings.unknown,
          outOfOffice: false,
        };

      case "offline":
        return {
          status: "offline" as const,
          text:
            activity === "outofoffice" ? strings.outOfOffice : strings.offline,
          outOfOffice: activity === "outofoffice",
        };

      default:
        return {
          status: "offline" as const,
          text: strings.offline,
          outOfOffice: activity === "outofoffice",
        };
    }
  }, [user?.presence?.availability, user?.presence?.activity, strings]);

  const displayName = user?.displayName || userId || strings.unknownUser;

  const upn = user?.userPrincipalName || user?.mail || "";

  const image = user?.userPhoto
    ? {
        src: user.userPhoto,
        alt: displayName,
      }
    : undefined;

  const content = (
    <div className={mergeClasses(styles.root, className)}>
      {avatarOnly ? (
        <Avatar
          color="colorful"
          image={image}
          size={avatarSize}
          name={displayName}
          badge={{
            status: presenceInfo.status,
            outOfOffice: presenceInfo.outOfOffice,
          }}
          initials={initials}
        />
      ) : (
        <Persona
          primaryText={
            <Body1Strong className={styles.textStyle}>
              {displayName}
            </Body1Strong>
          }
          textPosition={textPosition}
          presence={{
            status: presenceInfo.status,
            outOfOffice: presenceInfo.outOfOffice,
          }}
          secondaryText={
            secondaryText?.showSecondaryText ? (
              <span className={styles.textStyle}>
                {secondaryText.text || user?.jobTitle || strings.unknown}
              </span>
            ) : undefined
          }
          tertiaryText={
            tertiaryText?.showTertiaryText ? (
              <span className={styles.textStyle}>
                {tertiaryText.text ||
                  user?.mail ||
                  user?.userPrincipalName ||
                  strings.unknown}
              </span>
            ) : undefined
          }
          quaternaryText={
            quaternaryText?.showQuaternaryText ? (
              <span className={styles.textStyle}>
                {quaternaryText.text || presenceInfo.text}
              </span>
            ) : undefined
          }
          avatar={{
            color: "colorful",
            initials,
            image,
            size: avatarSize,
          }}
          textAlignment="start"
        />
      )}
    </div>
  );

  if (!showHoverCard || !upn) {
    return content;
  }

  return <LivePersona upn={upn} template={content} />;
};

export const UserCard = React.memo(UserCardComponent);
