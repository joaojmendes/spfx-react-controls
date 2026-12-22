import type * as React from 'react';

export interface ToolbarIconButtonProps {
  label: string;
  icon: React.ReactElement;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}
