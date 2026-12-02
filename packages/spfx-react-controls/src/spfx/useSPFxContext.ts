import { useContext } from 'react';
import type { BaseComponentContext } from '@microsoft/sp-component-base';
import { SPFxContext } from './SPFxContext';

/**
 * Returns the SPFx component context provided by `SPFxControlsProvider`.
 *
 * @returns The SPFx `BaseComponentContext`, or `undefined` when the control is
 * rendered outside of a `SPFxControlsProvider` and no context prop was given.
 *
 * @example
 * ```tsx
 * const context = useSPFxContext();
 * const webTitle = context?.pageContext.web.title;
 * ```
 */
export function useSPFxContext(): BaseComponentContext | undefined {
  return useContext(SPFxContext);
}
