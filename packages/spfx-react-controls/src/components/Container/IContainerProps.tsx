import * as React from 'react';


export interface IContainerProps {
  className?: string;
  children?: React.ReactNode;
  style?: React.CSSProperties; // Allow custom inline styles
  alignItems?: 'flex-start' | 'center' | 'flex-end' | 'stretch';
  justifyContent?: 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around';
  flexDirection?: 'row' | 'column';
  centerContent?: boolean; // Toggle the use of the Center component
  maxWidth?: number | string;
}
