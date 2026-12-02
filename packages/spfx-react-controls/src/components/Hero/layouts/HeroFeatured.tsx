import * as React from 'react';

import { IHeroLayoutProps } from '../IHeroProps';
import { HeroItem } from '../HeroItem';
import { useHeroLayout } from '../useHeroLayout';
import { useHeroRotation } from '../../../hooks/useHeroRotation';
import { Grid } from '../../Grid';

export const HeroFeatured: React.FC<IHeroLayoutProps> = ({ items, height, heroProps, containerWidth }) => {
  const visibleItems = useHeroRotation(items, 2, heroProps.rotation);
  const { resolvedHeight } = useHeroLayout(height);
  const isMobile = containerWidth > 0 && containerWidth < 576;

  return (
    <Grid
      styles={{
        gridTemplateColumns: isMobile ? '1fr' : '2fr 1fr',
        height: resolvedHeight,
        gap: '3px',
        overflow: 'hidden',
      }}
    >
      {visibleItems.map((item) => (
        <HeroItem key={item.id} item={item} heroProps={heroProps} containerWidth={containerWidth} />
      ))}
    </Grid>
  );
};

 
