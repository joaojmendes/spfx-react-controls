import { css } from '@emotion/css';
import {
  checkboxClassNames,
  radioClassNames,
  tokens,
} from '@fluentui/react-components';

export interface PhotoAlbumSelectionStyles {
  indicator: string;
  control: string;
}

const selectorSize = tokens.spacingHorizontalXXL;

const photoAlbumSelectionStyles: PhotoAlbumSelectionStyles = {
  indicator: css({
    position: 'absolute',
    insetBlockStart: tokens.spacingVerticalXS,
    insetInlineEnd: tokens.spacingHorizontalXS,
    zIndex: 2,
    pointerEvents: 'auto',
  }),
  control: css({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: selectorSize,
    height: selectorSize,
    margin: 0,
    padding: 0,
    borderRadius: tokens.borderRadiusCircular,
    backgroundColor: 'transparent',
    boxShadow: 'none',
    '&[data-fui-focus-within]:focus-within::after': {
      borderRadius: tokens.borderRadiusCircular,
    },
    [`& .${checkboxClassNames.input}, & .${radioClassNames.input}`]: {
      inset: 0,
      width: '100%',
      height: '100%',
    },
    [`& .${checkboxClassNames.indicator}, & .${radioClassNames.indicator}`]: {
      width: selectorSize,
      height: selectorSize,
      minWidth: selectorSize,
      margin: 0,
      borderRadius: tokens.borderRadiusCircular,
    },
    [`& .${radioClassNames.indicator}::after`]: {
      width: selectorSize,
      height: selectorSize,
    },
  }),
};

export function usePhotoAlbumSelectionStyles(): PhotoAlbumSelectionStyles {
  return photoAlbumSelectionStyles;
}
