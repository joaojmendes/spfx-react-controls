import * as React from 'react';
import type { BaseComponentContext } from '@microsoft/sp-component-base';

/**
 * Internal React context holding the SPFx component context.
 * Consumed by `useSPFxContext` — not exported from the package root.
 */
export const SPFxContext = React.createContext<BaseComponentContext | undefined>(undefined);
SPFxContext.displayName = 'SPFxContext';
