import * as React from "react";
import { mergeClasses } from "@fluentui/react-components";
import { Open16Regular } from "@fluentui/react-icons";
import { Icon } from "@iconify/react";
import { AppsDensity, IAppItem } from "./IAppsProps";
import { Card } from "../Card";
import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl";
import { useAppsStyles } from "./useAppsStyles";

interface IconBadgeProps {
  item: IAppItem;
  badgeClassName: string;
  imageClassName: string;
  size?: "tile" | "tileCompact" | "list" | "dialog";
}

export const AppIconBadge: React.FC<IconBadgeProps> = ({
  item,
  badgeClassName,
  imageClassName,
  size = "tile",
}) => {
  const styles = useAppsStyles();

  // 1. Image badge — unless user explicitly prefers the icon
  if (item.imageUrl && !item.preferIcon) {
    return (
      <div className={mergeClasses(badgeClassName, styles.iconBadgeImage)}>
        <img src={item.imageUrl} alt="" className={imageClassName} />
      </div>
    );
  }

  const inlineStyle: React.CSSProperties = {};
  if (item.color) inlineStyle.background = item.color;

  // 2. Iconify icon (selected via IconPicker)
  if (item.iconifyIcon) {
    const iconPx =
      size === "tile"
        ? 24
        : size === "tileCompact" || size === "list"
          ? 20
          : 18;
    return (
      <div className={badgeClassName} style={inlineStyle}>
        <Icon icon={item.iconifyIcon} width={iconPx} height={iconPx} />
      </div>
    );
  }

  // 3. ReactNode icon or letter fallback
  return (
    <div className={badgeClassName} style={inlineStyle}>
      {item.icon ?? item.title.charAt(0).toUpperCase()}
    </div>
  );
};

interface IAppTileProps {
  item: IAppItem;
  density: AppsDensity;
  isSystem?: boolean;
  onAppClick?: (item: IAppItem) => void | boolean;
}

export const AppTile: React.FC<IAppTileProps> = ({
  item,
  density,
  isSystem,
  onAppClick,
}) => {
  const styles = useAppsStyles();

  const handleClick = (e: React.MouseEvent | React.KeyboardEvent) => {
    if ("key" in e && e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    if (onAppClick) {
      const result = onAppClick(item);
      if (result === false) return;
    }
    const target = item.openInNewTab !== false ? "_blank" : "_self";
    window.open(item.linkUrl, target, "noopener,noreferrer");
  };

  return (
    <Card
      appearance="filled"
      aria-label={item.title}
      width="100%"
      className={mergeClasses(
        styles.tile,
        density === "compact" ? styles.tileCompact : undefined,
        isSystem ? styles.tileSystem : undefined,
      )}
      onClick={handleClick as React.MouseEventHandler<HTMLDivElement>}
      cardBody={
        <Stack
          direction="vertical"
          alignItems="center"
          gap="s"
          justifyContent="start"
        >
          <Stack
            direction="vertical"
            alignItems="center"
            gap="xxs"
            justifyContent="start"
          >
            <AppIconBadge
              item={item}
              badgeClassName={mergeClasses(
                styles.tileIconBadge,
                density === "compact" ? styles.tileIconBadgeCompact : undefined,
              )}
              imageClassName={styles.tileIconImage}
              size={density === "compact" ? "tileCompact" : "tile"}
            />
          </Stack>
          <Stack
            direction="vertical"
            alignItems="center"
            justifyContent="center"
          >
            <TypographyControl
              fontSize="xs"
              fontWeight="semibold"
              style={{ textAlign: "center", lineHeight: 1.3 }}
              numberOfLines={2}
              block
              truncate
            >
              {item.title}
            </TypographyControl>
          </Stack>
        </Stack>
      }
    />
  );
};

// ---------------------------------------------------------------------------
// List row variant
// ---------------------------------------------------------------------------

interface IAppListRowProps {
  item: IAppItem;
  isSystem?: boolean;
  onAppClick?: (item: IAppItem) => void | boolean;
}

export const AppListRow: React.FC<IAppListRowProps> = ({
  item,
  isSystem,
  onAppClick,
}) => {
  const styles = useAppsStyles();

  const handleClick = (e: React.MouseEvent | React.KeyboardEvent) => {
    if ("key" in e && e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    if (onAppClick) {
      const result = onAppClick(item);
      if (result === false) return;
    }
    const target = item.openInNewTab !== false ? "_blank" : "_self";
    window.open(item.linkUrl, target, "noopener,noreferrer");
  };

  return (
    <Card
      appearance="subtle"
      aria-label={item.title}
      className={mergeClasses(
        styles.listRow,
        isSystem ? styles.tileSystem : undefined,
      )}
      onClick={handleClick as React.MouseEventHandler<HTMLDivElement>}
      cardBody={
        <Stack direction="horizontal" alignItems="center" gap="m">
          <AppIconBadge
            item={item}
            badgeClassName={styles.listIconBadge}
            imageClassName={styles.tileIconImage}
            size="list"
          />
          <Stack
            direction="vertical"
            style={{ flex: 1, minWidth: 0, gap: "1px" }}
          >
            <TypographyControl
              fontSize="s"
              fontWeight="semibold"
              numberOfLines={1}
              block
              truncate
            >
              {item.title}
            </TypographyControl>
            {item.description && (
              <TypographyControl fontSize="xs" numberOfLines={1} block truncate>
                {item.description}
              </TypographyControl>
            )}
          </Stack>
          <Open16Regular style={{ flexShrink: 0, opacity: 0.5 }} />
        </Stack>
      }
    />
  );
};
