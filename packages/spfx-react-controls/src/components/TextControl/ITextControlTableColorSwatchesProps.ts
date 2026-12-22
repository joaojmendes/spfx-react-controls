import type { TextControlTableColorOption } from './textControlTableColors';

export interface TextControlTableColorSwatchesProps {
  ariaLabel: string;
  colors: readonly TextControlTableColorOption[];
  columns: number;
  selectedValue?: string;
  onSelect: (value: string) => void;
}
