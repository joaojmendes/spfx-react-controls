import * as React from "react";

import { IHeroLayoutProps } from "../IHeroProps";
import { HeroItem } from "../HeroItem";
import { useHeroStyles } from "../useHeroStyles";
import { useHeroLayout } from "../useHeroLayout";
import { Carousel } from "../../Carousel";
import { Stack } from "../../Stack";

export const HeroCarousel: React.FC<IHeroLayoutProps> = ({
  items,
  height,
  heroProps,
  containerWidth,
}) => {
  const { carouselWrapper } = useHeroStyles(heroProps, containerWidth);
  const { numericHeight } = useHeroLayout(height);
  const slideHeight = numericHeight - 50;

  const slides = items.map((item) => (
    <HeroItem
      key={item.id}
      item={item}
      heroProps={heroProps}
      containerWidth={containerWidth}
      itemHeight={slideHeight}
    />
  ));

  return (
    <Stack className={carouselWrapper} height={numericHeight}>
      <Carousel items={slides} height={numericHeight} />
    </Stack>
  );
};
