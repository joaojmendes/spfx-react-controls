import { IBaseProps } from '../baseComponentProps/IBaseProps';

export type SplitPaneDirection = 'horizontal' | 'vertical';

export interface ISplitPaneProps extends IBaseProps {
  /** Split direction: 'horizontal' (left | right) or 'vertical' (top | bottom). @default 'horizontal' */
  direction?: SplitPaneDirection;
  /** Default size (in px or %) of the primary (first) pane. @default '50%' */
  defaultSize?: string | number;
  /** Minimum size in px for the primary pane. @default 100 */
  minSize?: number;
  /** Maximum size in px for the primary pane. @default Infinity */
  maxSize?: number;
  /** Minimum size in px for the secondary pane. @default 100 */
  minSecondarySize?: number;
  /** Width of the resizer handle in px. @default 6 */
  resizerSize?: number;
  /** Whether the panes are resizable. @default true */
  resizable?: boolean;
  /** Callback fired while resizing, receives primary pane size in px. */
  onResize?: (size: number) => void;
  /** Callback fired when resizing ends, receives primary pane size in px. */
  onResizeEnd?: (size: number) => void;
  /** Content for the primary (first) pane. */
  primaryContent: React.ReactNode;
  /** Content for the secondary (second) pane. */
  secondaryContent: React.ReactNode;
}
