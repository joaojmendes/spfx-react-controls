import React from 'react';
import { TextControl, type ITextControlFont } from '@spteck/spfx-react-controls';

const CONTENT = `<h1>Brand-aware editing</h1>
<p>Select text and choose a font from the font family picker between the style and font size controls.</p>
<p>The list shows a Default option, Brand Center fonts, standard fonts, and host-provided custom fonts.</p>`;

// Host-provided Brand Center fixture. In production the consuming app would
// resolve these with the useBrandCenterFonts hook, which also injects the
// @font-face rules for the CDN font URLs.
const BRAND_CENTER_FONTS: ITextControlFont[] = [
  {
    name: 'Contoso Sans',
    source: 'brand-center',
    fontFaces: [
      { url: '/showcase/fixtures/fonts/contoso-sans.woff2', fontWeight: 400, fontStyle: 'normal' },
      { url: '/showcase/fixtures/fonts/contoso-sans-bold.woff2', fontWeight: 700, fontStyle: 'normal' },
    ],
  },
];

// Host-provided custom font fixture. The production implementation registers
// these with the browser FontFace API from SiteAssets/SPTECK/Fonts. The
// fixtures below use locally installed faces so the sample works offline.
const CUSTOM_FONTS: ITextControlFont[] = [
  { name: 'Cascadia Code', source: 'custom' },
  { name: 'Lucida Console', source: 'custom' },
];

export const TextControlFontFamiliesSample = (): React.ReactElement => (
  <TextControl
    defaultValue={CONTENT}
    placeholder="Pick a font from the toolbar"
    fontFamilies={[...BRAND_CENTER_FONTS, ...CUSTOM_FONTS]}
  />
);