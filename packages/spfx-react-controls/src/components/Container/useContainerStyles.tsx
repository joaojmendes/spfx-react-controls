/* eslint-disable @typescript-eslint/explicit-function-return-type */
import * as React from 'react';

import { IContainerProps } from './IContainerProps';
import { useComponentUtils } from '../../utils';

export const useContainerStyles = (props: IContainerProps) => {
  const {maxWidth } = props;
  const { getBaseStyles } = useComponentUtils();
  const containerStyles = React.useCallback(
    (containerWidth: number, containerHeight: number): React.CSSProperties => {
      if (!containerWidth || !containerHeight) return {};
      const baseStyles = getBaseStyles(props, containerWidth, containerHeight);
      return {
        ...baseStyles,
        maxWidth: maxWidth,
      };
    }, [getBaseStyles, maxWidth, props]);
    
  return { containerStyles };
};
