import React from 'react';
import { TextControl } from '@spteck/spfx-react-controls';
import {
  injectTextControlShowcaseFontFaces,
  TEXT_CONTROL_SHOWCASE_FONTS,
} from '../../data/textControlFontFamilies';

const CONTENT = `<h1>Brand-aware editing</h1>
<p>Select text and choose a font from the font family picker between the style and font size controls.</p>
<p>The list shows a Default option, Brand Center fonts, standard fonts, and host-provided custom fonts.</p>`;

// The host owns font resolution. In production the Brand Center fonts come
// from the useBrandCenterFonts hook (which also injects their @font-face
// rules) and custom fonts are registered with the browser FontFace API from
// SiteAssets/SPTECK/Fonts. This showcase fixture serves the Inter family
// (SIL OFL 1.1) from the showcase's own assets; the effect injects the
// @font-face rules so the browser really loads them.
export const TextControlFontFamiliesSample = (): React.ReactElement => {
  React.useEffect(() => {
    injectTextControlShowcaseFontFaces(TEXT_CONTROL_SHOWCASE_FONTS);
  }, []);

  return (
    <TextControl
      defaultValue={CONTENT}
      placeholder="Pick a font from the toolbar"
      fontFamilies={TEXT_CONTROL_SHOWCASE_FONTS}
    />
  );
};