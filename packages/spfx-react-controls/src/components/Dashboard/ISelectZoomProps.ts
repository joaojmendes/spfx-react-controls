/** Props of the Dashboard zoom-level selector menu. */
export interface ISelectZoomProps {
  IsOpen: boolean;
  onChange?: (value: { spanCols: number; spanRows: number }) => void;
  values: { spanCols: number; spanRows: number };
  maxCols: number;
  maxRows: number;
}