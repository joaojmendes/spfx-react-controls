import React from 'react';
import { mergeClasses } from '@fluentui/react-components';
import { css } from '@emotion/css';
import { IBackgroundImageProps } from './IBackgroundImageProps';
import { useBackgroundImageStyles } from './useBackgroundImageStyles';

export const BackgroundImage: React.FC<IBackgroundImageProps> = React.memo(
  ({
    src,
    srcSet,
    sizes,
    opacity = 1,
    objectFit = 'cover',
    objectPosition = 'center',
    alt = '',
    children,
    radius = 'none',
    loading = 'lazy',
    fetchPriority = 'auto',
    className,
    style,
  }) => {
    const styles = useBackgroundImageStyles(radius, opacity, objectFit, objectPosition);
    const styleClassName = React.useMemo(
      () => (style ? css(style as Parameters<typeof css>[0]) : undefined),
      [style],
    );

    return (
      <div
        className={mergeClasses(styles.root, styleClassName, className)}
      >
        <img
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          alt={alt}
          className={styles.img}
          loading={loading}
          {...{ fetchpriority: fetchPriority }}
          decoding="async"
        />
        {children && (
          <div className={styles.content}>
            {children}
          </div>
        )}
      </div>
    );
  },
);

BackgroundImage.displayName = 'BackgroundImage';
