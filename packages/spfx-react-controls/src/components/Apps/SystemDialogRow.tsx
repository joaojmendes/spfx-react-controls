import { LockClosed20Regular } from "@fluentui/react-icons";
import * as React from "react";
import { TypographyControl } from "../TypographyControl";
import { AppIconBadge } from "./AppItem";
import { ISystemDialogRowProps } from "./ISystemDialogRowProps";
import { useAppsStrings } from "../../localization";

export const SystemDialogRow: React.FC<ISystemDialogRowProps> = ({
  item,
  styles,
}) => {
  const strings = useAppsStrings();

  return (
    <div className={styles.dialogRow} style={{ opacity: 0.8 }}>
      <span
        className={styles.dragHandle}
        style={{ opacity: 0.3, cursor: "default", pointerEvents: "none" }}
        aria-hidden
      >
        <LockClosed20Regular />
      </span>

      <AppIconBadge
        item={item}
        badgeClassName={styles.dialogIconBadge}
        imageClassName={styles.tileIconImage}
        size="dialog"
      />

      <TypographyControl
        fontSize="s"
        fontWeight="semibold"
        className={styles.dialogRowTitle}
      >
        {item.title}
      </TypographyControl>
      <TypographyControl className={styles.systemPill} fontSize="xs">
        {strings.cantChange}
      </TypographyControl>
    </div>
  );
};
