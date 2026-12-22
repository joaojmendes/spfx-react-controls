// Type-only import: the enum stays in the component file (runtime value);
// the cycle is erased at compile time.
import type { Elayout } from './GridButtons';

export interface IGridButtonsProps {
  currentLayout: Elayout;
  onLayoutChange: (layout: Elayout) => void;
  className?: string;
}
