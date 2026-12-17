import type { ITextControlFont } from './TextControlFont';
import type { TextControlFontFamilySource } from './TextControl.types';

/** Host fonts grouped by source for the font family picker list. */
export interface TextControlFontGroup {
  source: TextControlFontFamilySource;
  fonts: ReadonlyArray<ITextControlFont>;
}