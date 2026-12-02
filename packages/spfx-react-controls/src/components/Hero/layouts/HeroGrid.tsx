import * as React from 'react';

import { IHeroLayoutProps } from '../IHeroProps';
import { HeroItem } from '../HeroItem';
import { useHeroStyles } from '../useHeroStyles';
import { useHeroLayout } from '../useHeroLayout';

export const HeroGrid: React.FC<IHeroLayoutProps> = ({ items, height, heroProps, containerWidth }) => {
  const { gridRoot } = useHeroStyles(heroProps, containerWidth);
  const { resolvedHeight } = useHeroLayout(height);

  return (
    <div className={gridRoot}>
      {items.map((item) => (
        <HeroItem
          key={item.id}
          item={item}
          heroProps={heroProps}
          containerWidth={containerWidth}
          itemHeight={resolvedHeight}
        />
      ))}
    </div>
  );
};

 
