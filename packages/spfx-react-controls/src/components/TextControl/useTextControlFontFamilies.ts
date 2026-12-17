import * as React from 'react';
import type { IBrandCenterFont } from '../../models/IBrandCenterFonts';
import { normalizeTextControlFontKey } from './textControlHelpers';
import type { ITextControlFont } from './TextControlFont';
import type { TextControlFontGroup } from './TextControlFontGroup';
import type { TextControlFontFamilySource } from './TextControl.types';

export type { TextControlFontGroup };

/**
 * Standard system fonts offered when the host does not provide extra fonts.
 * Mirrors the standard font stack used by SharePoint text editing.
 */
export const TEXT_CONTROL_STANDARD_FONTS: ReadonlyArray<ITextControlFont> = [
  'Arial',
  'Arial Black',
  'Bahnschrift',
  'Calibri',
  'Cambria',
  'Cascadia Code',
  'Comic Sans MS',
  'Consolas',
  'Courier New',
  'Georgia',
  'Helvetica',
  'Impact',
  'Lucida Console',
  'Microsoft YaHei',
  'MS Gothic',
  'Segoe UI',
  'SimSun',
  'Tahoma',
  'Times New Roman',
  'Trebuchet MS',
  'Verdana',
].map((name) => ({ name, source: 'system' as const }));

const isBrandCenterFont = (font: ITextControlFont | IBrandCenterFont): font is IBrandCenterFont =>
  !('source' in font) || (font as Partial<ITextControlFont>).source === undefined;

/**
 * Normalizes host-provided fonts (which may be `IBrandCenterFont` entries from
 * `useBrandCenterFonts` or `ITextControlFont` descriptors) into the picker
 * model, grouped by source and de-duplicated by family name. Host-provided
 * fonts win over the standard fonts; order within each group is preserved.
 *
 * `IBrandCenterFont` entries flagged with `isFallback: true` — the Fluent UI
 * defaults `useBrandCenterFonts` synthesizes when Brand Center is unavailable —
 * are automatically classified as system fonts, so hosts can pass the hook
 * result straight through without filtering or relabeling. The full original
 * CSS font stack is preserved as the entry name.
 */
export const resolveTextControlFontGroups = (
  hostFonts: ReadonlyArray<ITextControlFont | IBrandCenterFont> | undefined,
): TextControlFontGroup[] => {
  const seen = new Set<string>();
  const track = (font: ITextControlFont): boolean => {
    const key = normalizeTextControlFontKey(font.name);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  };

  const groups = new Map<TextControlFontFamilySource, ITextControlFont[]>();
  const add = (font: ITextControlFont): boolean => {
    if (!track(font)) return false;
    const existing = groups.get(font.source);
    if (existing) existing.push(font);
    else groups.set(font.source, [font]);
    return true;
  };

  // Host fonts first (Brand Center, custom/system), then the standard fonts.
  // A host font that shadows a standard font keeps its declared group and
  // keeps its own entry because the host list wins deduplication.
  for (const font of hostFonts ?? []) {
    if (!isBrandCenterFont(font)) {
      add(font);
      continue;
    }
    // Fluent UI fallback entries synthesized by `useBrandCenterFonts` are
    // system fonts, not Brand Center fonts; their original CSS stack is kept.
    add({
      name: font.name,
      source: font.isFallback ? ('system' as const) : ('brand-center' as const),
      fontFaces: font.fontFaces,
    });
  }
  for (const font of TEXT_CONTROL_STANDARD_FONTS) {
    add(font);
  }

  const orderedSources: TextControlFontFamilySource[] = [
    'brand-center',
    'system',
    'custom',
  ];
  return orderedSources
    .filter((source) => groups.has(source))
    .map((source) => ({ source, fonts: groups.get(source)! }));
};

/** Memoized font groups for `TextControlProps.fontFamilies`. */
export const useTextControlFontGroups = (
  fontFamilies: ReadonlyArray<ITextControlFont | IBrandCenterFont> | undefined,
): TextControlFontGroup[] => React.useMemo(
  () => resolveTextControlFontGroups(fontFamilies),
  [fontFamilies],
);