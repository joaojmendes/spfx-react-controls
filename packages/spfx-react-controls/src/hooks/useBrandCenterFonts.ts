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
 * Parses font-weight and font-style from the "Font faces" metadata value
 * (e.g. "Bold", "Thin Italic", "ExtraBold") or falls back to filename parsing.
 */
function parseFontFaceMetadata(
  fontFacesValue: string | undefined,
  fileName: string
): { fontWeight: number; fontStyle: 'normal' | 'italic' } {
  const source = fontFacesValue?.trim() || fileName.replace(/\.[^.]+$/, '');
  const lower = source.toLowerCase();
  const isItalic = lower.includes('italic') || lower.includes('oblique');

  // Clean up: remove "italic"/"oblique" to isolate the weight token
  const cleaned = lower.replace(/italic|oblique/gi, '').trim().replace(/[\s_-]+/g, '');

  let fontWeight = WEIGHT_MAP[cleaned] ?? 400;

  // If no exact match, scan for weight keywords
  if (fontWeight === 400 && cleaned !== 'regular' && cleaned !== 'normal' && cleaned !== '') {
    for (const [token, weight] of Object.entries(WEIGHT_MAP)) {
      if (cleaned.includes(token)) {
        fontWeight = weight;
        break;
      }
    }
  }

  return { fontWeight, fontStyle: isItalic ? 'italic' : 'normal' };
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
        d?: { results?: ISPFontLibraryItem[] };
        value?: ISPFontLibraryItem[];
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
      const items: ISPFontLibraryItem[] = itemsData.d?.results ?? itemsData.value ?? [];

      // Group items by font family name (from library metadata column)
      const familyMap = new Map<string, { items: ISPFontLibraryItem[] }>();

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

          // Read OData__SPFontFaces metadata (e.g. "Bold", "Thin Italic", "Regular")
          const fontFacesValue = item[FIELD_FONT_FACES] as string | undefined;
          const { fontWeight, fontStyle } = parseFontFaceMetadata(fontFacesValue, fileName);

          const url = `${siteOrigin}${fileRef}`;
          fontFaces.push({ url, fontWeight, fontStyle });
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
