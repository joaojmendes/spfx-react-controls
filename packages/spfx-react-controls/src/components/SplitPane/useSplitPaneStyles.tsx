/* eslint-disable @typescript-eslint/explicit-function-return-type */
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';
import { ISplitPaneProps } from './ISplitPaneProps';

export interface ISplitPaneStyles {
  root: string;
  pane: (size?: number | string) => string;
  secondaryPane: string;
  resizer: string;
  resizerActive: string;
  resizerGrip: string;
  gripDot: string;
}

export const useSplitPaneStyles = (props: ISplitPaneProps): ISplitPaneStyles => {
  const {
    direction = 'horizontal',
    resizerSize = 6,
  } = props;

  const isHorizontal = direction === 'horizontal';

  const root = css({
    position: 'relative',
    width: '100%',
    height: '100%',
  });

  const pane = (size?: number | string): string => {
    const sizeValue = size !== undefined
      ? typeof size === 'number' ? `${size}px` : size
      : undefined;

    return css({
      overflow: 'auto',
      position: 'relative',
      ...(isHorizontal
        ? { width: sizeValue, height: '100%' }
        : { height: sizeValue, width: '100%' }),
    });
  };

  const secondaryPane = css({
    flex: 1,
    overflow: 'auto',
    position: 'relative',
    minWidth: 0,
    minHeight: 0,
  });

  const resizer = css({
    flex: '0 0 auto',
    ...(isHorizontal
      ? {
          width: resizerSize,
          cursor: 'col-resize',
          height: '100%',
        }
      : {
          height: resizerSize,
          cursor: 'row-resize',
          width: '100%',
        }),
    backgroundColor: tokens.colorNeutralStroke1,
    transition: 'background-color 150ms ease',
    userSelect: 'none',
    zIndex: 1,
  });

  const resizerActive = css({
    backgroundColor: tokens.colorBrandStroke1,
  });

  const resizerGrip = css({
    gap: '2px',
  });

  const gripDot = css({
    width: 3,
    height: 3,
    borderRadius: '50%',
    backgroundColor: tokens.colorNeutralForeground3,
  });

  return {
    root,
    pane,
    secondaryPane,
    resizer,
    resizerActive,
    resizerGrip,
    gripDot,
  };
};
