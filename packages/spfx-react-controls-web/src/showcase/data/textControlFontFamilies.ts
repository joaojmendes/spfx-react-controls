import type { ITextControlFont } from '@spteck/spfx-react-controls';

/**
 * Host-provided font fixtures used by the TextControl Showcase and the E2E
 * harness. The font files are the Inter family (Inter v4.1, SIL Open Font
 * License 1.1, see `public/fixtures/fonts/LICENSE.txt`) served from the
 * showcase's own `public/fixtures/fonts` directory.
 */

/**
 * Brand Center fixture: mirrors the shape `useBrandCenterFonts` returns after
 * injecting `@font-face` rules for the CDN font URLs. In production the
 * host resolves these fonts with `useBrandCenterFonts` (or passes the same
 * `ITextControlFont` descriptors read from the Brand Fonts library).
 */
export const TEXT_CONTROL_BRAND_CENTER_FONTS: ITextControlFont[] = [
  {
    name: 'Inter',
    source: 'brand-center',
    fontFaces: [
      { url: '/fixtures/fonts/Inter-Regular.woff2', fontWeight: 400, fontStyle: 'normal' },
      { url: '/fixtures/fonts/Inter-Bold.woff2', fontWeight: 700, fontStyle: 'normal' },
    ],
  },
];

/**
 * Custom font fixture: production hosts register these with the browser
 * FontFace API from `SiteAssets/SPTECK/Fonts`; here the faces are served as
 * local files so the sample works offline.
 */
export const TEXT_CONTROL_CUSTOM_FONTS: ITextControlFont[] = [
  {
    name: 'Inter Display',
    source: 'custom',
    fontFaces: [
      { url: '/fixtures/fonts/InterDisplay-SemiBold.woff2', fontWeight: 600, fontStyle: 'normal' },
    ],
  },
];

/** All fixture fonts passed to `TextControl` through `fontFamilies`. */
export const TEXT_CONTROL_SHOWCASE_FONTS: ITextControlFont[] = [
  ...TEXT_CONTROL_BRAND_CENTER_FONTS,
  ...TEXT_CONTROL_CUSTOM_FONTS,
];

const injectedFontFaceKeys = new Set<string>();

/**
 * Registers `@font-face` rules for a fixture font so the browser actually
 * loads the files. Mirrors what `useBrandCenterFonts` does in production;
 * idempotent across component remounts.
 */
export const injectTextControlShowcaseFontFaces = (
  fonts: ITextControlFont[],
): void => {
  if (typeof document === 'undefined') return;
  for (const font of fonts) {
    for (const face of font.fontFaces ?? []) {
      const key = `${font.name}:${face.url}:${face.fontWeight}:${face.fontStyle}`;
      if (injectedFontFaceKeys.has(key)) continue;
      injectedFontFaceKeys.add(key);
      const style = document.createElement('style');
      style.setAttribute('data-text-control-font-fixture', font.name);
      style.textContent = `@font-face {
        font-family: '${font.name}';
        src: url('${face.url}') format('woff2');
        font-weight: ${face.fontWeight};
        font-style: ${face.fontStyle};
        font-display: swap;
      }`;
      document.head.append(style);
    }
  }
};