import * as React from "react";

import { IHeroLayoutProps } from "../IHeroProps";
import { HeroItem } from "../HeroItem";
import { useHeroStyles } from "../useHeroStyles";
import { useHeroLayout } from "../useHeroLayout";
import { Marquee } from "../../Marquee";
import { Stack } from "../../Stack";

export const HeroMosaic: React.FC<IHeroLayoutProps> = ({
  items,
  height,
  heroProps,
  containerWidth,
  mosaicOverflowMode = "marquee",
}) => {
  const {
    mosaicWrapper,
    mosaicPrimary,
    mosaicRightGrid,
    mosaicSpanFull,
    mosaicMarqueeLane,
    mosaicMarqueeItem,
    mosaicScrollLane,
  } = useHeroStyles(heroProps, containerWidth);

  const { mosaicHeight } = useHeroLayout(height);

  const hasOverflowItems = items.length > 5;
  const visibleItems = hasOverflowItems ? items : items.slice(0, 5);
  const primaryItem = visibleItems[0];
  const rightItems = visibleItems.slice(1);
  const isSmall = containerWidth > 0 && containerWidth < 576;

  if (!primaryItem) return null;

  const overflowItemHeight = isSmall ? 160 : 180;

  return (
    <Stack
      direction={isSmall ? "vertical" : "horizontal"}
      className={mosaicWrapper}
      height={isSmall ? undefined : mosaicHeight}
    >
      <HeroItem
        item={primaryItem}
        heroProps={heroProps}
        containerWidth={containerWidth}
        className={mosaicPrimary}
        itemHeight={isSmall ? 260 : undefined}
      />

      {rightItems.length > 0 && !hasOverflowItems && (
        <div className={mosaicRightGrid(rightItems.length)}>
          {rightItems.map((item, i) => (
            <HeroItem
              key={item.id}
              item={item}
              heroProps={heroProps}
              containerWidth={containerWidth}
              itemHeight={isSmall ? 180 : undefined}
              className={
                rightItems.length === 3 && i === 2 && containerWidth >= 1100
                  ? mosaicSpanFull
                  : undefined
              }
            />
          ))}
        </div>
      )}

      {rightItems.length > 0 &&
        hasOverflowItems &&
        mosaicOverflowMode === "marquee" && (
          <div className={mosaicMarqueeLane}>
            <Marquee
              orientation="vertical"
              duration={60000}
              pauseOnHover
              repeat={2}
              gap="3px"
              fadeEdgeSize="2%"
            >
              {rightItems.map((item) => (
                <div key={item.id} className={mosaicMarqueeItem}>
                  <HeroItem
                    item={item}
                    heroProps={heroProps}
                    containerWidth={containerWidth}
                    itemHeight={overflowItemHeight}
                  />
                </div>
              ))}
            </Marquee>
          </div>
        )}

      {rightItems.length > 0 &&
        hasOverflowItems &&
        mosaicOverflowMode === "scroll" && (
          <div className={mosaicScrollLane}>
            {rightItems.map((item) => (
              <div key={item.id} className={mosaicMarqueeItem}>
                <HeroItem
                  item={item}
                  heroProps={heroProps}
                  containerWidth={containerWidth}
                  itemHeight={overflowItemHeight}
                />
              </div>
            ))}
          </div>
        )}
    </Stack>
  );
};
