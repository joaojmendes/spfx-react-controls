/**
 * @module useBrandCenterFonts
 *
 * **Undocumented API warning** — This hook uses `/_api/SP.BrandCenter/Configuration`,
 * an internal SharePoint endpoint that is **not** part of the public REST API.
 * The list-item queries against the Brand Fonts library use standard SP REST.
 * If the Configuration endpoint changes, the hook falls back to Fluent UI 9 defaults.
 *
 * @see {@link https://learn.microsoft.com/sharepoint/dev/design/use-brand-center-fonts-in-spfx-components}
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { SPHttpClient } from '@microsoft/sp-http';
import { useSPFxContext } from '../spfx/useSPFxContext';
import { useLogging } from './useLogging';
import type {
  IBrandCenterFont,
  IBrandCenterFontFace,
  IBrandCenterConfigurationResponse,
  IBrandCenterConfigurationData,
  ISPFontLibraryItem,
} from '../models/IBrandCenterFonts';
import type { IUseBrandCenterFontsOptions, IUseBrandCenterFontsReturn } from '../models/IUseBrandCenterFonts';

export type { IUseBrandCenterFontsOptions, IUseBrandCenterFontsReturn } from '../models/IUseBrandCenterFonts';

/**
 * Internal REST wire type for Brand Fonts library items.
 *
 * Live tenants return `OData__SPFontFaces` as an array of weight/style
 * labels (e.g. `["Medium"]`, or the full label set of a variable font
 * package), or `null`. The public `ISPFontLibraryItem` keeps its previously
 * published `string` field contract, so the real wire shape is handled
 * through this generic specialization (the default `Faces` parameter makes
 * `ISPFontLibraryItem<TFaces = string>` fully backward compatible).
 * This type is intentionally **not** re-exported from the package root.
 */
type ISPFontLibraryWireItem = ISPFontLibraryItem<string | string[] | null>;

// Global set tracking which @font-face rules have been injected
const injectedFontFaces = new Set<string>();

/**
 * Injects @font-face CSS rules for a Brand Center font into the document head.
 * Skips faces that have already been injected (idempotent).
 */
function injectFontFaces(font: IBrandCenterFont): void {
  font.fontFaces.forEach((face: IBrandCenterFontFace) => {
    const key = `${font.name}|${face.fontWeight}|${face.fontStyle}`;
    if (injectedFontFaces.has(key)) return;

    // Determine font format from url extension
    const ext = face.url.split('.').pop()?.split('?')[0]?.toLowerCase();
    const formatMap: Record<string, string> = {
      woff2: 'woff2',
      woff: 'woff',
      ttf: 'truetype',
      otf: 'opentype',
      eot: 'embedded-opentype',
    };
    const format = (ext && formatMap[ext]) || 'woff2';

    const css = `@font-face {
  font-family: "${font.name}";
  src: url("${face.url}") format("${format}");
  font-weight: ${face.fontWeight};
  font-style: ${face.fontStyle};
  font-display: swap;
}`;
    const style = document.createElement('style');
    style.setAttribute('data-brand-font', font.name);
    style.textContent = css;
    document.head.appendChild(style);
    injectedFontFaces.add(key);
  });
}

/**
 * Extracts the configuration data from the SP.BrandCenter/Configuration response,
 * handling both OData v3 (d wrapper) and nometadata formats.
 */
function extractConfigData(
  data: IBrandCenterConfigurationResponse | undefined
): IBrandCenterConfigurationData | undefined {
  if (!data) return undefined;
  if (data.d) return data.d;
  if (data.BrandFontLibraryUrl || data.SiteUrl) return data as IBrandCenterConfigurationData;
  return undefined;
}

/** Font file extensions we recognize */
const FONT_EXTENSIONS = new Set(['woff2', 'woff', 'ttf', 'otf', 'eot']);

/** Map common font-face weight tokens → CSS font-weight values */
const WEIGHT_MAP: Record<string, number> = {
  thin: 100, hairline: 100,
  extralight: 200, ultralight: 200,
  light: 300,
  regular: 400, normal: 400,
  medium: 500,
  semibold: 600, demibold: 600,
  bold: 700,
  extrabold: 800, ultrabold: 800,
  black: 900, heavy: 900,
};

/**
 * Distinct weight tokens sorted by descending length, so the keyword scan
 * matches the most specific token first: "extrabold" (800) must win over
 * the "bold" (700) substring it contains within labels like
 * "Condensed ExtraBold Italic" or filenames like "InterDisplay-ExtraBold".
 */
const WEIGHT_TOKENS_BY_LENGTH = Array.from(
  new Set(Object.keys(WEIGHT_MAP)),
).sort((a, b) => b.length - a.length || a.localeCompare(b));

/**
 * Parses a single font-weight/style label (e.g. "Bold", "Thin Italic",
 * "ExtraBold") into a numeric weight and style.
 */
function parseFontFaceLabel(
  label: string
): { fontWeight: number; fontStyle: 'normal' | 'italic' } {
  const lower = label.toLowerCase();
  const isItalic = lower.includes('italic') || lower.includes('oblique');

  // Clean up: remove "italic"/"oblique" to isolate the weight token
  const cleaned = lower.replace(/italic|oblique/gi, '').trim().replace(/[\s_-]+/g, '');

  let fontWeight = WEIGHT_MAP[cleaned] ?? 400;

  // If no exact match, scan for weight keywords — most specific (longest)
  // token first so "extrabold" beats the "bold" substring, and the earliest
  // matching position breaks length ties.
  if (fontWeight === 400 && cleaned !== 'regular' && cleaned !== 'normal' && cleaned !== '') {
    let bestWeight = 400;
    let bestMatchIndex = -1;
    for (const token of WEIGHT_TOKENS_BY_LENGTH) {
      const matchIndex = cleaned.indexOf(token);
      if (matchIndex !== -1 && (bestMatchIndex === -1 || matchIndex < bestMatchIndex)) {
        bestMatchIndex = matchIndex;
        bestWeight = WEIGHT_MAP[token];
      }
    }
    if (bestMatchIndex !== -1) fontWeight = bestWeight;
  }

  return { fontWeight, fontStyle: isItalic ? 'italic' : 'normal' };
}

/**
 * Normalizes the OData__SPFontFaces metadata value and maps it to zero or
 * more font faces.
 *
 * The live Brand Center library returns this column as an **array** of
 * weight/style labels — a single-element array such as `["Medium"]`, or the
 * full label set of a variable font package (`["Thin", "ExtraLight", …,
 * "Black"]`). Older tenants returned a single string ("Bold",
 * "Thin Italic"). Both shapes are supported; missing, `null`, empty or
 * blank-only values fall back to filename parsing. Non-string labels
 * embedded in an array are ignored. Malformed metadata never discards the
 * enclosing font family.
 */
function parseFontFaceMetadata(
  fontFacesValue: unknown,
  fileName: string
): Array<{ fontWeight: number; fontStyle: 'normal' | 'italic' }> {
  // Legacy shape: a single string value ("Bold", "Thin Italic").
  if (typeof fontFacesValue === 'string') {
    const label = fontFacesValue.trim();
    if (label) return [parseFontFaceLabel(label)];
    return [parseFontFaceLabel(fileName.replace(/\.[^.]+$/, ''))];
  }

  // Real shape: an array of labels — map every entry, not just the first.
  if (Array.isArray(fontFacesValue)) {
    const faces = fontFacesValue
      .filter((label): label is string => typeof label === 'string' && label.trim().length > 0)
      .map((label) => parseFontFaceLabel(label));
    if (faces.length > 0) return faces;
    return [parseFontFaceLabel(fileName.replace(/\.[^.]+$/, ''))];
  }

  // Missing (undefined), null or any other malformed value: filename parsing.
  return [parseFontFaceLabel(fileName.replace(/\.[^.]+$/, ''))];
}

// The Brand Fonts library defines these columns with internal names that
// start with an underscore ('_SPFontFamilyName', '_SPFontFaces',
// '_SPFontVisible'). The SharePoint REST API requires the 'OData__' prefix
// for such fields in $select and in the response JSON; using the raw
// internal names fails with HTTP 400 ("The field or property ... does not
// exist"). Verified against the live Brand Fonts library fields endpoint:
// OData__SPFontFamilyName, OData__SPFontFaces, OData__SPFontVisible.

/** REST field name (with OData__ prefix) for the Font family name column */
const FIELD_FONT_FAMILY = 'OData__SPFontFamilyName';
/** REST field name (with OData__ prefix) for the Font face (weight/style label) column */
const FIELD_FONT_FACES = 'OData__SPFontFaces';
/** REST field name (with OData__ prefix) for the Visible flag column */
const FIELD_FONT_VISIBLE = 'OData__SPFontVisible';

/**
 * Fluent UI 9 default font families — used as fallback when the tenant
 * does not have Brand Center configured or the Brand Center API fails.
 */
const FLUENT_UI_DEFAULT_FONTS: IBrandCenterFont[] = [
  {
    id: 'fluent-base',
    name: "'Segoe UI', 'Segoe UI Web (West European)', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', sans-serif",
    isDefault: true,
    fontFaces: [],
    isFallback: true,
  },
  {
    id: 'fluent-monospace',
    name: "'Cascadia Code', 'Cascadia Mono', Consolas, 'Courier New', monospace",
    isDefault: false,
    fontFaces: [],
    isFallback: true,
  },
  {
    id: 'fluent-numeric',
    name: "'Bahnschrift', 'Segoe UI', 'Segoe UI Web (West European)', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', sans-serif",
    isDefault: false,
    fontFaces: [],
    isFallback: true,
  },
];

/**
 * React hook that loads fonts from the SharePoint Brand Center and
 * injects `@font-face` rules so they can be used anywhere in the app
 * — including with `TypographyControl`'s `fontFamily` prop.
 *
 * @example
 * ```tsx
 * const { fontFamilyNames, defaultFont, loading } = useBrandCenterFonts();
 *
 * if (loading) return <Spinner />;
 *
 * return (
 *   <TypographyControl fontFamily={defaultFont?.name} fontSize="l">
 *     Hello from Brand Center
 *   </TypographyControl>
 * );
 * ```
 */
export const useBrandCenterFonts = (
  options: IUseBrandCenterFontsOptions = {},
): IUseBrandCenterFontsReturn => {
  const { siteUrl, disabled, fonts: staticFonts } = options;
  const context = useSPFxContext();
  const { warn, error: logError } = useLogging();

  const [fonts, setFonts] = useState<IBrandCenterFont[]>(staticFonts ?? []);
  const [loading, setLoading] = useState(!disabled && !staticFonts);
  const [error, setError] = useState<string | undefined>();
  const [isBrandCenterAvailable, setIsBrandCenterAvailable] = useState(false);
  const fetchedRef = useRef(false);

  const fetchFonts = useCallback(async () => {
    if (disabled) return;

    const baseUrl = siteUrl ?? context?.pageContext.web.absoluteUrl;
    if (!baseUrl) {
      const msg = 'useBrandCenterFonts: no siteUrl provided and pageContext.web.absoluteUrl is not available.';
      warn(msg);
      setError(msg);
      setLoading(false);
      return;
    }
    if (!context) {
      const msg = 'useBrandCenterFonts: render within SPFxControlsProvider.';
      warn(msg);
      setError(msg);
      setLoading(false);
      return;
    }

    // Step 1: Call /_api/SP.BrandCenter/Configuration to get the font library URL
    setLoading(true);
    setError(undefined);

    try {
      const configEndpoint = `${baseUrl}/_api/SP.BrandCenter/Configuration`;

      const configResponse = await context.spHttpClient.get(
        configEndpoint,
        SPHttpClient.configurations.v1,
        { headers: { Accept: 'application/json;odata=nometadata' } },
      );
      if (!configResponse.ok) {
        throw new Error(
          `SharePoint REST returned ${configResponse.status}: ${configEndpoint}`,
        );
      }
      const configData = await configResponse.json() as IBrandCenterConfigurationResponse;
      const config = extractConfigData(configData);

      // Extract the font library URL — handle SP.ResourcePath object or flat string
      const rawLibUrl = config?.BrandFontLibraryUrl;
      const fontLibraryFullUrl: string | undefined =
        typeof rawLibUrl === 'string'
          ? rawLibUrl
          : (rawLibUrl as { DecodedUrl?: string })?.DecodedUrl;

      // Check if Brand Center feature is enabled (handle boolean or string "true")
      const featureEnabled =
        config?.IsBrandCenterSiteFeatureEnabled === true ||
        String(config?.IsBrandCenterSiteFeatureEnabled).toLowerCase() === 'true';

      // If Brand Center is not configured or no font library URL, fall back to Fluent UI defaults
      if (!fontLibraryFullUrl || !featureEnabled) {
        warn('useBrandCenterFonts: Brand Center is not configured for this tenant — using Fluent UI 9 defaults.');
        setIsBrandCenterAvailable(false);
        setFonts(FLUENT_UI_DEFAULT_FONTS);
        setLoading(false);
        return;
      }

      // Extract SiteUrl — could be SP.ResourcePath object or flat string
      const rawSiteUrl = config?.SiteUrl;
      const brandSiteUrl: string =
        typeof rawSiteUrl === 'string'
          ? rawSiteUrl
          : (rawSiteUrl as { DecodedUrl?: string })?.DecodedUrl
            ?? baseUrl;
      const siteOrigin = new URL(brandSiteUrl).origin;

      // Derive the server-relative URL of the font library
      const libraryServerRelUrl = fontLibraryFullUrl.startsWith('http')
        ? new URL(fontLibraryFullUrl).pathname
        : fontLibraryFullUrl;

      // Step 2: Query the font library list items with $expand=File to get
      // file URLs and metadata columns (OData__SPFontFamilyName,
      // OData__SPFontFaces, OData__SPFontVisible)
      const itemsEndpoint =
        `${brandSiteUrl}/_api/web/GetList('${encodeURIComponent(libraryServerRelUrl)}')/items` +
        `?$select=Id,FileLeafRef,FileRef,${FIELD_FONT_FAMILY},${FIELD_FONT_FACES},${FIELD_FONT_VISIBLE},File/Name,File/ServerRelativeUrl` +
        `&$expand=File&$top=5000`;

      interface ISPItemsResponse {
        d?: { results?: ISPFontLibraryWireItem[] };
        value?: ISPFontLibraryWireItem[];
      }
      const itemsResponse = await context.spHttpClient.get(
        itemsEndpoint,
        SPHttpClient.configurations.v1,
        { headers: { Accept: 'application/json;odata=nometadata' } },
      );
      if (!itemsResponse.ok) {
        throw new Error(
          `SharePoint REST returned ${itemsResponse.status}: ${itemsEndpoint}`,
        );
      }
      const itemsData = await itemsResponse.json() as ISPItemsResponse;
      const items: ISPFontLibraryWireItem[] = itemsData.d?.results ?? itemsData.value ?? [];

      // Group items by font family name (from library metadata column)
      const familyMap = new Map<string, { items: ISPFontLibraryWireItem[] }>();

      for (const item of items) {
        const fileName = item.File?.Name ?? item.FileLeafRef ?? '';
        const ext = fileName.split('.').pop()?.toLowerCase() ?? '';
        if (!FONT_EXTENSIONS.has(ext)) continue;

        // Skip items that are not visible
        if (item[FIELD_FONT_VISIBLE] === false) continue;

        // Read font family name from OData__SPFontFamilyName metadata
        const familyName =
          (item[FIELD_FONT_FAMILY] as string)
          // Fallback: derive from filename (part before first hyphen)
          ?? fileName.replace(/\.[^.]+$/, '').split(/[-_]/)[0]
          ?? fileName;

        const existing = familyMap.get(familyName);
        if (existing) {
          existing.items.push(item);
        } else {
          familyMap.set(familyName, { items: [item] });
        }
      }

      // Build IBrandCenterFont[] from grouped items
      const brandFonts: IBrandCenterFont[] = [];

      for (const [familyName, group] of familyMap) {
        const fontFaces: IBrandCenterFontFace[] = [];

        for (const item of group.items) {
          const fileName = item.File?.Name ?? item.FileLeafRef ?? '';
          const fileRef = item.File?.ServerRelativeUrl ?? item.FileRef ?? '';
          if (!fileRef) continue;

          // Read OData__SPFontFaces metadata — an array of weight/style
          // labels on live tenants (e.g. ["Bold"], ["Thin", …, "Black"] for
          // variable fonts), or a legacy single string. Every label maps to
          // a face of the same font file.
          const fontFacesValue = item[FIELD_FONT_FACES];
          const url = `${siteOrigin}${fileRef}`;
          for (const { fontWeight, fontStyle } of parseFontFaceMetadata(fontFacesValue, fileName)) {
            fontFaces.push({ url, fontWeight, fontStyle });
          }
        }

        if (fontFaces.length > 0) {
          brandFonts.push({
            id: familyName,
            name: familyName,
            isDefault: false,
            fontFaces,
          });
        }
      }

      // Mark first font as default if none is explicitly set
      if (brandFonts.length > 0 && !brandFonts.some((f) => f.isDefault)) {
        brandFonts[0].isDefault = true;
      }

      // Inject @font-face rules
      brandFonts.forEach(injectFontFaces);
      setFonts(brandFonts);
      setIsBrandCenterAvailable(true);
    } catch (e) {
      const message = e instanceof Error ? e.message : String(e);
      logError('useBrandCenterFonts: failed to load fonts — falling back to Fluent UI 9 defaults', e instanceof Error ? e : undefined);
      setError(message);
      setIsBrandCenterAvailable(false);
      // Fall back to Fluent UI 9 default fonts
      setFonts(FLUENT_UI_DEFAULT_FONTS);
    } finally {
      setLoading(false);
    }
  }, [disabled, siteUrl, context?.pageContext?.web?.absoluteUrl, context]);

  // Fetch on mount (once)
  useEffect(() => {
    if (staticFonts) {
      // If fonts were provided statically, just inject them
      staticFonts.forEach(injectFontFaces);
      return;
    }
    if (!fetchedRef.current && !disabled) {
      fetchedRef.current = true;
      fetchFonts();
    }
  }, [fetchFonts, staticFonts, disabled]);

  const defaultFont = fonts.find((f) => f.isDefault);
  const fontFamilyNames = fonts.map((f) => f.name);

  return {
    fonts,
    fontFamilyNames,
    defaultFont,
    loading,
    error,
    isBrandCenterAvailable,
    refresh: fetchFonts,
  };
};
