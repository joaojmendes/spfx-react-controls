import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface QRCodeSampleStyles {
  controls: string;
  control: string;
  previewCard: string;
  sampleCard: string;
  sampleLabel: string;
  logoPreview: string;
}

const styles: QRCodeSampleStyles = {
  controls: css({
    width: '100%',
    alignItems: 'flex-end',
  }),
  control: css({
    width: '13rem',
    maxWidth: '100%',
  }),
  previewCard: css({
    width: '100%',
    maxWidth: '28rem',
    alignItems: 'center',
    padding: tokens.spacingVerticalL,
    border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusLarge,
    backgroundColor: tokens.colorNeutralBackground1,
  }),
  sampleCard: css({
    width: '10rem',
    minHeight: '10rem',
    alignItems: 'center',
    justifyContent: 'space-between',
  }),
  sampleLabel: css({
    width: '100%',
    textAlign: 'center',
    overflowWrap: 'anywhere',
  }),
  logoPreview: css({
    width: '100%',
    maxWidth: '20rem',
    alignItems: 'center',
  }),
};

export const useQRCodeSampleStyles = (): QRCodeSampleStyles => styles;
