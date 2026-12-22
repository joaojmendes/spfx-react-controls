import type { IRenderLabelProps } from '../../../RenderLabel/RenderLabel';

export interface IRenderAttributeProps extends IRenderLabelProps {
  value?: string | number | JSX.Element;
  infoLabel?: string;
  showInfoIcon?: boolean;
  variant?: "body1" | "caption1";
  multiline?: boolean;
}
