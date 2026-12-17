/**
 * Host-provided font family descriptor for the TextControl font family picker.
 *
 * TextControl stays independent of SharePoint and storage implementations: the
 * consuming application resolves fonts (Brand Center, standards, custom) and
 * passes them through `TextControlProps.fontFamilies`.
 *
 * For a future custom font implementation the host is expected to:
 * 1. Download the font file referenced by `source` (WOFF2/WOFF/TTF/OTF stored
 *    in `SiteAssets/SPTECK/Fonts`) and register it with the browser-native
 *    FontFace API, using `@font-face url()` sources when convenient.
 * 2. Persist only the font reference and metadata (name and source) with the
 *    document — never Base64 font data — so every viewer can re-register the
 *    font and render saved content faithfully.
 */
export interface ITextControlFont {
  /** Font family name used as the CSS font-family value. */
  name: string;
  /**
   * Where the font is available from. `system` covers standard fonts installed
   * on the client; `brand-center` fonts come from the SharePoint Brand Center
   * (see `IBrandCenterFont.name`, which is compatible with this API);
   * `custom` fonts are host-provided and must be registered by the host
   * (FontFace API or @font-face) before use.
   */
  source: 'brand-center' | 'system' | 'custom';
  /**
   * Font faces that must be registered before the font can be used
   * (Brand Center CDN URLs or future custom font URLs). Empty for system
   * fonts. When omitted the font is assumed to be available locally.
   */
  fontFaces?: ReadonlyArray<{
    /** URL of the font file (WOFF2, WOFF, TTF or OTF). */
    url: string;
    /** Numeric font weight (100–900). */
    fontWeight: number;
    /** Font style. */
    fontStyle: 'normal' | 'italic';
  }>;
  /** Optional metadata describing the source of the font reference. */
  metadata?: Record<string, string>;
}