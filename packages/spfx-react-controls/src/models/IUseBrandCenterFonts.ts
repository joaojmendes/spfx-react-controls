import type { IBrandCenterFont } from './IBrandCenterFonts';

export type { IBrandCenterFont } from './IBrandCenterFonts';

export interface IUseBrandCenterFontsOptions {
  /** SharePoint site URL. When omitted, reads from `pageContext.web.absoluteUrl`. */
  siteUrl?: string;
  /**
   * Disable fetching from the Brand Center API and supply fonts directly
   * via the `fonts` property instead.
   */
  disabled?: boolean;
  /** Provide Brand Center fonts directly, bypassing the API fetch. */
  fonts?: IBrandCenterFont[];
}

export interface IUseBrandCenterFontsReturn {
  /** Available Brand Center fonts, or Fluent UI defaults if none are configured. */
  fonts: IBrandCenterFont[];
  /** Font family names ready for use in CSS or a typography control. */
  fontFamilyNames: string[];
  /** The organisation's designated default font, or `undefined` if not set. */
  defaultFont: IBrandCenterFont | undefined;
  /** `true` while fonts are being fetched from the Brand Center API. */
  loading: boolean;
  /** Error message if the fetch failed, or `undefined` on success. */
  error: string | undefined;
  /** Whether Brand Center fonts are configured for this tenant. */
  isBrandCenterAvailable: boolean;
  /**
   * Re-fetch fonts from the Brand Center API, bypassing the shared metadata
   * cache (the cached entry is replaced and the `@font-face` rules are
   * updated in place).
   */
  refresh: () => Promise<void>;
}
