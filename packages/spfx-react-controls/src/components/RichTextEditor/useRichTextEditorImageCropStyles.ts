import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';

export interface IRichTextEditorImageCropStyles {
  dialogSurface: string;
  cropViewport: string;
  cropper: string;
  controls: string;
  control: string;
  error: string;
}

export const useRichTextEditorImageCropStyles = (): IRichTextEditorImageCropStyles => ({
  dialogSurface: css({
    width: 'min(92vw, 48rem)',
    maxWidth: 'min(92vw, 48rem)',
  }),
  cropViewport: css({
    position: 'relative',
    width: '100%',
    minHeight: '20rem',
    height: 'min(60vh, 32rem)',
    overflow: 'hidden',
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorNeutralBackgroundStatic,
  }),
  cropper: css({
    width: '100%',
    height: '100%',
    backgroundColor: tokens.colorNeutralBackgroundStatic,
    color: tokens.colorBrandBackground,
    '& .advanced-cropper-simple-line': {
      borderColor: tokens.colorBrandStroke1,
    },
    '& .advanced-cropper-simple-line--hover': {
      borderColor: tokens.colorBrandStroke2,
    },
    '& .advanced-cropper-simple-handler': {
      backgroundColor: tokens.colorBrandBackground,
      border: `1px solid ${tokens.colorNeutralForegroundOnBrand}`,
    },
    '& .advanced-cropper-stencil-overlay': {
      color: tokens.colorNeutralBackgroundStatic,
      opacity: 0.62,
    },
  }),
  controls: css({
    width: '100%',
  }),
  control: css({
    flex: 1,
  }),
  error: css({
    marginTop: tokens.spacingVerticalS,
  }),
});
