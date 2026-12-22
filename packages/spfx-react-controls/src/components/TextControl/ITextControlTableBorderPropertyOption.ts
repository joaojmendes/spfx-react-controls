import type * as React from 'react';

export interface TextControlTableBorderPropertyOption<T extends string> {
  value: T;
  label: string;
  icon?: React.ReactElement;
}
