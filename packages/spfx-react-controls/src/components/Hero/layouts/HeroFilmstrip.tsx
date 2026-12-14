import * as React from "react";

import { IHeroLayoutProps } from "../IHeroProps";
import { HeroItem } from "../HeroItem";
import { useHeroStyles } from "../useHeroStyles";
import { useHeroLayout } from "../useHeroLayout";
import { Stack } from "../../Stack";

export const HeroFilmstrip: React.FC<IHeroLayoutProps> = ({
  items,
  height,
  heroProps,
  containerWidth,
}) => {
  const { filmstripRoot, filmstripItem } = useHeroStyles(
    heroProps,
    containerWidth,
  );
  const { resolvedHeight } = useHeroLayout(height);

  return (
    <Stack
      direction="horizontal"
      className={filmstripRoot}
      height={resolvedHeight}
    >
      {items.map((item) => (
        <Stack key={item.id} className={filmstripItem}>
          <HeroItem
            item={item}
            heroProps={heroProps}
            containerWidth={containerWidth}
          />
        </Stack>
      ))}
    </Stack>
  );
};
