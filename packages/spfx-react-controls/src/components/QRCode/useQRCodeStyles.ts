import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface QRCodeStyles {
  root: string;
  responsive: string;
  preview: string;
  actions: string;
  error: string;
}

const styles: QRCodeStyles = {
  root: css({
    boxSizing: 'border-box',
    width: 'fit-content',
    maxWidth: '100%',
    minWidth: 0,
    alignItems: 'center',
  }),
  responsive: css({ width: '100%' }),
  preview: css({
    boxSizing: 'border-box',
    maxWidth: '100%',
    lineHeight: 0,
    '& > svg': { display: 'block', maxWidth: '100%' },
  }),
  actions: css({
    boxSizing: 'border-box',
    width: '100%',
    minWidth: 0,
    padding: tokens.spacingVerticalXS,
    border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorNeutralBackground2,
  }),
  error: css({ width: '100%', minWidth: '16rem', maxWidth: '24rem' }),
};

export const useQRCodeStyles = (): QRCodeStyles => styles;
