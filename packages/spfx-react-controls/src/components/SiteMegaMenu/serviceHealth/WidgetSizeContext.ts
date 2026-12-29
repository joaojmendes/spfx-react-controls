import * as React from 'react';

export interface IWidgetSize {
  width: number;
  height: number;
}

export const WidgetSizeContext = React.createContext<IWidgetSize>({ width: 0, height: 0 });

/** Returns the pixel dimensions of the nearest WidgetContainer ancestor. */
export const useWidgetSize = (): IWidgetSize => React.useContext(WidgetSizeContext);
