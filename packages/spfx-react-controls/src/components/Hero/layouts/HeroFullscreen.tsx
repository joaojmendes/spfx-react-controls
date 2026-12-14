import * as React from "react";

import { IHeroLayoutProps } from "../IHeroProps";
import { HeroItem } from "../HeroItem";
import { useHeroLayout } from "../useHeroLayout";
import { useHeroRotation } from "../../../hooks/useHeroRotation";
import { Stack } from "../../Stack";

export const HeroFullscreen: React.FC<IHeroLayoutProps> = ({
  items,
  height,
  heroProps,
  containerWidth,
}) => {
  const visibleItems = useHeroRotation(items, 1, heroProps.rotation);
  const { resolvedHeight } = useHeroLayout(height);
  const item = visibleItems[0];

  if (!item) return null;

  return (
    <Stack width="100%" height={resolvedHeight}>
      <HeroItem
        item={item}
        heroProps={heroProps}
        containerWidth={containerWidth}
      />
    </Stack>
  );
};
