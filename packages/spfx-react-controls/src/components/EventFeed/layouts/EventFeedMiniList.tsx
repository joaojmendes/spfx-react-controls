import * as React from "react";
import { Stack } from "../../Stack";
import { EventMiniCard } from "../../EventMiniCard";
import { IEventFeedLayoutProps } from "../IEventFeedProps";
import { useLocalization } from "../../..";

/**
 * MiniList layout — a compact vertical list of EventMiniCard items.
 * Each card shows a flush brand-colour (or image) left panel with the date
 * badge overlaid in white, plus title and time on the right.
 * Ideal for narrow sidebars and dashboard widgets.
 */
export const EventFeedMiniList: React.FC<IEventFeedLayoutProps> = ({
  items,
  locale,
  timeZone,
  headlineLines,
  onClick,
}) => {
  if (!items.length) return null;
  const localizationContext = useLocalization();
  const resolvedLocale =
    locale ?? localizationContext?.locale ?? navigator.language;
  return (
    <Stack direction="vertical" gap="s" width="100%">
      {items.map((item) => (
        <EventMiniCard
          key={item.id}
          item={item}
          linkUrl={item.linkUrl}
          locale={resolvedLocale}
          timeZone={timeZone}
          headlineLines={headlineLines}
          onClick={onClick ? (e) => onClick(e) : undefined}
        />
      ))}
    </Stack>
  );
};
