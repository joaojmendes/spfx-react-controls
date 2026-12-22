import type * as React from 'react';
import type { TextControlTableBorderPropertyOption } from './ITextControlTableBorderPropertyOption';

export interface TextControlTableBorderPropertyMenuProps<T extends string> {
  group: string;
  label: string;
  value: T;
  valueLabel: string;
  icon: React.ReactElement;
  options: readonly TextControlTableBorderPropertyOption<T>[];
  onSelect: (value: T) => void;
}
