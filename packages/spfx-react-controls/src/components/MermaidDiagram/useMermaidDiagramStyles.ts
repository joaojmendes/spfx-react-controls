/* eslint-disable @typescript-eslint/explicit-function-return-type */
import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';
import { IMermaidDiagramProps } from './IMermaidDiagramProps';

export interface IMermaidDiagramStyles {
  root: string;
  svgContainer: string;
  loading: string;
}

export const useMermaidDiagramStyles = (props: IMermaidDiagramProps): IMermaidDiagramStyles => {
  const {
    width,
    height,
    zoomable = false,
  } = props;

  const root = css({
    position: 'relative',
    borderRadius: tokens.borderRadiusMedium,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    width: width ?? '100%',
    height: height ?? 'auto',
    ...(zoomable ? { cursor: 'grab' } : {}),
  });

  const svgContainer = css({
    width: '100%',
  });

  const loading = css({
    color: tokens.colorNeutralForeground3,
    fontFamily: tokens.fontFamilyBase,
    fontSize: tokens.fontSizeBase300,
  });

  return {
    root,
    svgContainer,
    loading,
  };
};
