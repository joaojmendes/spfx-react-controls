import type * as React from 'react';
import type { TextControlBulletListStyle } from './TextControl.types';

export interface BulletListOption {
  value: TextControlBulletListStyle;
  label: string;
  icon: React.ReactElement;
}
