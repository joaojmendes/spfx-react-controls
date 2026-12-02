import * as React from 'react';

/**
 * Culture information resolved from the host SPFx page context.
 *
 * This mirrors the subset of `ICultureInfo` the library needs and is provided
 * by `SPFxControlsProvider` so that `LocalizationProvider` can follow the
 * SharePoint UI language automatically — the same way first-party web parts do.
 */
export interface ISPFxCultureContextValue {
  /** UI language used for string translation (e.g. `'pt-PT'`). */
  locale: string;
  /** Formatting culture (e.g. `'pt-PT'`). */
  culture: string;
  /** Whether the UI language is right-to-left. */
  isRtl: boolean;
}

export const SPFxCultureContext = React.createContext<ISPFxCultureContextValue | undefined>(
  undefined,
);
SPFxCultureContext.displayName = 'SPFxCultureContext';
