/**
 * @module IBrandCenterFonts
 *
 * **Important — undocumented API surface**
 *
 * The SharePoint Brand Center does **not** expose a publicly documented REST API
 * for reading fonts.  This module relies on:
 *
 * 1. `/_api/SP.BrandCenter/Configuration` — an **undocumented** internal
 *    endpoint used by SharePoint's own UI.  It may change without notice.
 * 2. Standard SP REST list-item queries (`/_api/web/GetList(…)/items`) against
 *    the Brand Fonts library — this part **is** documented.
 *
 * The officially supported approaches for Brand Center fonts are:
 * - **SPFx CSS variables**: `var(--fontFamilyCustomFont100)` … `var(--fontFamilyCustomFont1700)`
 *   {@link https://learn.microsoft.com/sharepoint/dev/design/use-brand-center-fonts-in-spfx-components}
 * - **PowerShell**: `Get-SPOFontPackage` / `Add-SPOFontPackage`
 *   {@link https://learn.microsoft.com/powershell/module/microsoft.online.sharepoint.powershell/get-spofontpackage}
 *
 * If the undocumented endpoint breaks in a future update, the hook
 * falls back gracefully to Fluent UI 9 default fonts (Segoe UI).
 */

/**
 * Represents a single font face within a Brand Center font package.
 * Each face maps to an @font-face CSS rule with a specific weight/style.
 */
export interface IBrandCenterFontFace {
  /** CDN URL of the font file (woff2, woff, ttf, etc.) */
  url: string;
  /** Numeric font weight (100–900) */
  fontWeight: number;
  /** Font style — "normal" or "italic" */
  fontStyle: "normal" | "italic";
}

/**
 * Represents a font package from the SharePoint Brand Center.
 * A font package groups one or more font faces under a single family name.
 */
export interface IBrandCenterFont {
  /** Unique identifier of the font package */
  id: string;
  /** Font family name (used as the CSS font-family value) */
  name: string;
  /** Whether this is the organization's default font */
  isDefault: boolean;
  /** Individual font face definitions (weights/styles) */
  fontFaces: IBrandCenterFontFace[];
  /**
   * `true` when this entry is a Fluent UI 9 fallback font synthesized by
   * `useBrandCenterFonts` because Brand Center is unavailable or the request
   * failed. Consumers that present Brand Center fonts elsewhere can check
   * `useBrandCenterFonts().isBrandCenterAvailable` (or filter on this flag);
   * `TextControlProps.fontFamilies` classifies flagged entries as system
   * fonts automatically, so no host-side filtering is needed there.
   */
  isFallback?: boolean;
}

// ── SP REST API types ───────────────────────────────────────────────────

/** SP.ResourcePath shape from SharePoint REST */
export interface ISPResourcePath {
  DecodedUrl: string;
}

/**
 * Response shape returned by `/_api/SP.BrandCenter/Configuration`.
 * Returns the Brand Center configuration including the font library URL.
 * NOTE: BrandFontLibraryUrl and SiteUrl may be SP.ResourcePath objects
 * ({ DecodedUrl: string }) or plain strings depending on OData format.
 */
export interface IBrandCenterConfigurationResponse {
  /** OData v3 wrapper (odata=verbose) */
  d?: IBrandCenterConfigurationData;
  /** Direct properties (odata=nometadata) */
  BrandFontLibraryId?: string;
  BrandFontLibraryUrl?: ISPResourcePath | string;
  SiteUrl?: ISPResourcePath | string;
  IsPublicCdnEnabled?: boolean;
  IsBrandCenterSiteFeatureEnabled?: boolean | string;
}

/** Inner configuration data (used inside `d` wrapper or at top level) */
export interface IBrandCenterConfigurationData {
  BrandFontLibraryId?: string;
  BrandFontLibraryUrl?: ISPResourcePath | string;
  SiteUrl?: ISPResourcePath | string;
  IsPublicCdnEnabled?: boolean;
  IsBrandCenterSiteFeatureEnabled?: boolean | string;
}

/**
 * A SharePoint list item from the Brand Center Fonts library.
 * Font files are stored as list items with metadata columns whose internal
 * names start with an underscore ('_SPFontFamilyName', '_SPFontFaces',
 * '_SPFontVisible'). In the SharePoint REST API these fields must be
 * referenced with the 'OData__' prefix — both in $select and in the response
 * JSON — otherwise requests fail with HTTP 400. Verified against the live
 * Brand Fonts library fields endpoint:
 *   OData__SPFontFamilyName – Font family name (e.g. "Inter", "Inter Display")
 *   OData__SPFontFaces      – Font face weight+style (e.g. "Bold", "Thin Italic")
 *   OData__SPFontVisible    – Whether the font is visible
 *
 * NOTE: live tenants actually return `OData__SPFontFaces` as an **array** of
 * weight/style labels (e.g. `["Medium"]`, or the full label set of a variable
 * font package), or `null`. The published `string` field contract below is
 * preserved for compatibility; `useBrandCenterFonts` normalizes the real
 * wire shape through its internal `ISPFontLibraryWireItem` type, which
 * widens this field without affecting the public declarations.
 */
export interface ISPFontLibraryItem<TFaces = string> {
  /** File properties (from $expand=File) */
  File?: {
    Name: string;
    ServerRelativeUrl: string;
  };
  /** File name */
  FileLeafRef?: string;
  /** Server-relative file URL */
  FileRef?: string;
  /** Item ID */
  Id?: number;
  /** Font family name — OData__SPFontFamilyName */
  OData__SPFontFamilyName?: string;
  /**
   * Font face (weight/style label) — OData__SPFontFaces. The published
   * default is the legacy `string` shape; live tenants return an array of
   * labels or `null`, handled by `useBrandCenterFonts` through
   * `ISPFontLibraryItem<string | string[] | null>` without changing this
   * default.
   */
  OData__SPFontFaces?: TFaces;
  /** Visibility flag — OData__SPFontVisible */
  OData__SPFontVisible?: boolean;
  /**
   * @deprecated The REST API returns `OData__SPFontFamilyName` — this raw
   * internal name is never present in a response. Kept for backward
   * compatibility of existing type references.
   */
  _SPFontFamilyName?: string;
  /**
   * @deprecated The REST API returns `OData__SPFontFaces` — this raw
   * internal name is never present in a response. Kept for backward
   * compatibility of existing type references.
   */
  _SPFontFaces?: string;
  /**
   * @deprecated The REST API returns `OData__SPFontVisible` — this raw
   * internal name is never present in a response. Kept for backward
   * compatibility of existing type references.
   */
  _spFontVisible?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}
