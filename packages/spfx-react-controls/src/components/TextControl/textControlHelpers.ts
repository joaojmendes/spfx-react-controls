import type { Editor } from '@tiptap/core';
import type { Mark, Node as ProseMirrorNode } from '@tiptap/pm/model';
import { tokens } from '@fluentui/react-components';
import type {
  TextControlAlignment,
  TextControlBlockStyle,
  TextControlBulletListStyle,
  TextControlNumberListStyle,
} from './TextControl.types';

export const DEFAULT_TEXT_CONTENT = '<p></p>';
export const DEFAULT_TEXT_CONTROL_FONT_SIZE = '18px';

export const TEXT_CONTROL_BLOCK_STYLES: Array<{ value: TextControlBlockStyle; label: string }> = [
  { value: 'heading1', label: 'Heading 1' },
  { value: 'heading2', label: 'Heading 2' },
  { value: 'heading3', label: 'Heading 3' },
  { value: 'heading4', label: 'Heading 4' },
  { value: 'normal', label: 'Normal' },
  { value: 'no-spacing', label: 'No spacing' },
  { value: 'pull-quote', label: 'Pull quote' },
  { value: 'monospaced', label: 'Monospaced' },
];

export interface TextControlBlockStyleTypography {
  fontSize: string;
  lineHeight: string;
  fontWeight: 'regular' | 'semibold' | 'bold';
  fontFamily?: string;
}

export const TEXT_CONTROL_BLOCK_STYLE_TYPOGRAPHY: Record<
  TextControlBlockStyle,
  TextControlBlockStyleTypography
> = {
  heading1: {
    fontSize: tokens.fontSizeHero800,
    lineHeight: tokens.lineHeightHero800,
    fontWeight: 'bold',
  },
  heading2: {
    fontSize: tokens.fontSizeHero700,
    lineHeight: tokens.lineHeightHero700,
    fontWeight: 'semibold',
  },
  heading3: {
    fontSize: tokens.fontSizeBase600,
    lineHeight: tokens.lineHeightBase600,
    fontWeight: 'semibold',
  },
  heading4: {
    fontSize: tokens.fontSizeBase500,
    lineHeight: tokens.lineHeightBase500,
    fontWeight: 'semibold',
  },
  normal: {
    fontSize: DEFAULT_TEXT_CONTROL_FONT_SIZE,
    lineHeight: tokens.lineHeightBase400,
    fontWeight: 'regular',
  },
  'no-spacing': {
    fontSize: DEFAULT_TEXT_CONTROL_FONT_SIZE,
    lineHeight: tokens.lineHeightBase400,
    fontWeight: 'regular',
  },
  'pull-quote': {
    fontSize: tokens.fontSizeBase500,
    lineHeight: tokens.lineHeightBase500,
    fontWeight: 'semibold',
  },
  monospaced: {
    fontSize: tokens.fontSizeBase300,
    lineHeight: tokens.lineHeightBase300,
    fontWeight: 'regular',
    fontFamily: tokens.fontFamilyMonospace,
  },
};

export const isTextControlBlockStyle = (
  value: string | undefined,
): value is TextControlBlockStyle => TEXT_CONTROL_BLOCK_STYLES.some((item) => item.value === value);

export const TEXT_CONTROL_FONT_SIZES = [
  '10px',
  '12px',
  '14px',
  '16px',
  '18px',
  '20px',
  '24px',
  '28px',
  '32px',
  '36px',
  '42px',
  '68px',
];

const TEXT_CONTROL_BLOCK_STYLE_FONT_SIZES: Record<TextControlBlockStyle, string> = {
  heading1: '32px',
  heading2: '28px',
  heading3: '24px',
  heading4: '20px',
  normal: DEFAULT_TEXT_CONTROL_FONT_SIZE,
  'no-spacing': DEFAULT_TEXT_CONTROL_FONT_SIZE,
  'pull-quote': '20px',
  monospaced: '14px',
};

const MINIMUM_FONT_SIZE = 1;
const MAXIMUM_FONT_SIZE = 400;

export const normalizeTextControlFontSize = (value: string): string | null => {
  const numericValue = Number(value.trim());
  if (!Number.isFinite(numericValue) || numericValue < MINIMUM_FONT_SIZE || numericValue > MAXIMUM_FONT_SIZE) {
    return null;
  }
  return `${numericValue}px`;
};

export interface TextControlColorOption {
  value: string;
  label: string;
}

export const TEXT_CONTROL_FONT_THEME_COLORS: TextControlColorOption[] = [
  { value: tokens.colorNeutralForeground1, label: 'Theme text' },
  { value: tokens.colorNeutralForeground2, label: 'Theme text secondary' },
  { value: tokens.colorNeutralForeground3, label: 'Theme text tertiary' },
  { value: tokens.colorNeutralForeground4, label: 'Theme text disabled' },
  { value: tokens.colorNeutralForegroundInverted, label: 'Theme inverted text' },
  { value: tokens.colorNeutralBackgroundInverted, label: 'Theme dark' },
  { value: tokens.colorBrandForeground1, label: 'Theme brand foreground' },
  { value: tokens.colorBrandBackground, label: 'Theme brand' },
  { value: tokens.colorBrandBackgroundHover, label: 'Theme brand hover' },
  { value: tokens.colorBrandBackgroundPressed, label: 'Theme brand pressed' },
  { value: tokens.colorBrandBackgroundSelected, label: 'Theme brand selected' },
  { value: tokens.colorCompoundBrandBackground, label: 'Theme compound brand' },
  { value: tokens.colorBrandForeground2, label: 'Theme brand secondary' },
  { value: tokens.colorBrandBackgroundStatic, label: 'Theme brand static' },
  { value: tokens.colorNeutralStrokeAccessible, label: 'Theme neutral accent' },
  { value: tokens.colorBrandStroke1, label: 'Theme brand stroke' },
];

export const TEXT_CONTROL_FONT_STANDARD_COLORS: TextControlColorOption[] = [
  { value: tokens.colorPaletteDarkRedBorderActive, label: 'Dark red' },
  { value: tokens.colorPaletteRedBackground3, label: 'Red' },
  { value: tokens.colorPaletteMarigoldBackground3, label: 'Orange' },
  { value: tokens.colorPaletteYellowBackground3, label: 'Yellow' },
  { value: tokens.colorPaletteLightGreenBackground3, label: 'Lime' },
  { value: tokens.colorPaletteGreenBackground3, label: 'Green' },
  { value: tokens.colorPaletteLightTealBorderActive, label: 'Light blue' },
  { value: tokens.colorPaletteBlueBorderActive, label: 'Blue' },
  { value: tokens.colorPaletteNavyBorderActive, label: 'Dark blue' },
  { value: tokens.colorPalettePurpleBorderActive, label: 'Purple' },
];

export const TEXT_CONTROL_HIGHLIGHT_COLORS: TextControlColorOption[] = [
  { value: '#fff200', label: 'Yellow' },
  { value: '#00ff00', label: 'Green' },
  { value: '#00ffff', label: 'Cyan' },
  { value: '#ff00ff', label: 'Magenta' },
  { value: '#0000ff', label: 'Blue' },
  { value: '#ff0000', label: 'Red' },
  { value: '#000080', label: 'Dark blue' },
  { value: '#008080', label: 'Teal' },
  { value: '#008000', label: 'Dark green' },
  { value: '#800080', label: 'Purple' },
  { value: '#800000', label: 'Dark red' },
  { value: '#808000', label: 'Olive' },
  { value: '#808080', label: 'Dark grey' },
  { value: '#c0c0c0', label: 'Light grey' },
  { value: '#000000', label: 'Black' },
];

export const getCurrentBlockStyle = (editor: Editor): TextControlBlockStyle => {
  if (editor.isActive('heading', { level: 1 })) return 'heading1';
  if (editor.isActive('heading', { level: 2 })) return 'heading2';
  if (editor.isActive('heading', { level: 3 })) return 'heading3';
  if (editor.isActive('heading', { level: 4 })) return 'heading4';
  const spacing = editor.getAttributes('paragraph').textSpacing ?? editor.getAttributes('heading').textSpacing;
  if (spacing === 'no-spacing' || spacing === 'pull-quote' || spacing === 'monospaced') {
    return spacing;
  }
  return 'normal';
};

const getBlockStyleFromNode = (node: ProseMirrorNode | null | undefined): TextControlBlockStyle => {
  if (node?.type.name === 'heading') {
    const level: unknown = node.attrs.level;
    if (level === 1) return 'heading1';
    if (level === 2) return 'heading2';
    if (level === 3) return 'heading3';
    if (level === 4) return 'heading4';
  }

  const spacing: unknown = node?.attrs.textSpacing;
  if (spacing === 'no-spacing' || spacing === 'pull-quote' || spacing === 'monospaced') {
    return spacing;
  }

  return 'normal';
};

const getFontSizeFromMarks = (marks: readonly Mark[]): string | null => {
  const textStyle = marks.find((mark) => mark.type.name === 'textStyle');
  const fontSize: unknown = textStyle?.attrs.fontSize;
  return typeof fontSize === 'string' && fontSize.length > 0 ? fontSize : null;
};

const getDefaultFontSizeForNode = (node: ProseMirrorNode | null | undefined): string => (
  TEXT_CONTROL_BLOCK_STYLE_FONT_SIZES[getBlockStyleFromNode(node)]
);

/**
 * Gets the effective size for the current selection.
 *
 * TipTap only reports explicit text-style marks. SharePoint-style headings and
 * paragraphs also have an inherited block size, so that fallback must be part
 * of the toolbar state. An empty string represents a mixed-size selection.
 */
export const getCurrentFontSize = (editor: Editor): string => {
  const { doc, selection, storedMarks } = editor.state;

  if (selection.empty) {
    return getFontSizeFromMarks(storedMarks ?? selection.$head.marks())
      ?? getDefaultFontSizeForNode(selection.$head.parent);
  }

  const selectedFontSizes = new Set<string>();
  doc.nodesBetween(selection.from, selection.to, (node, _position, parent) => {
    if (node.isText) {
      selectedFontSizes.add(getFontSizeFromMarks(node.marks) ?? getDefaultFontSizeForNode(parent));
    }
  });

  if (selectedFontSizes.size === 0) {
    return getDefaultFontSizeForNode(selection.$head.parent);
  }

  return selectedFontSizes.size === 1
    ? selectedFontSizes.values().next().value ?? DEFAULT_TEXT_CONTROL_FONT_SIZE
    : '';
};

/**
 * Normalizes a CSS font-family value to a comparison key: the primary family,
 * lowercased with surrounding quotes removed. Fallback families (everything
 * after the first comma) are ignored, mirroring the Brand Center and
 * RichTextEditor font controls.
 */
export const normalizeTextControlFontKey = (fontFamily: string | null | undefined): string =>
  (fontFamily ?? '')
    .split(',')[0]
    .replace(/["']/g, '')
    .trim()
    .toLowerCase();

/**
 * Display name of a CSS font-family value: the primary family with
 * surrounding quotes removed. Fallback families (everything after the first
 * comma) are dropped. Returns `undefined` for empty input.
 */
export const normalizeTextControlFontName = (
  fontFamily: string | null | undefined,
): string | undefined => {
  const primary = (fontFamily ?? '').split(',')[0].replace(/["']/g, '').trim();
  return primary || undefined;
};

const FONT_FAMILY_MARK = 'textStyle';

const getFontFamilyFromMarks = (marks: readonly Mark[]): string | null => {
  const textStyle = marks.find((mark) => mark.type.name === FONT_FAMILY_MARK);
  const fontFamily: unknown = textStyle?.attrs.fontFamily;
  return typeof fontFamily === 'string' && fontFamily.length > 0 ? fontFamily : null;
};

export interface TextControlFontFamilyState {
  /**
   * Font family mark of the current selection, or `''` when the selection has
   * no explicit font family or is mixed.
   */
  fontFamily: string;
  /** `true` when the selection contains more than one distinct font family. */
  mixed: boolean;
}

/**
 * Gets the font family state for the current selection.
 *
 * Follows `getCurrentFontSize`: explicit textStyle marks only, with no
 * block-level fallback (the default font inherits from the control root).
 * Characters without an explicit family count as the inherited default, so a
 * mix of families — or a mix of families and default text — reports
 * `mixed: true`.
 */
export const getTextControlFontFamilyState = (editor: Editor): TextControlFontFamilyState => {
  const { doc, selection, storedMarks } = editor.state;

  if (selection.empty) {
    const fontFamily = getFontFamilyFromMarks(storedMarks ?? selection.$head.marks()) ?? '';
    return { fontFamily, mixed: false };
  }

  // Equivalent representations of the same family ('Georgia' vs
  // '"Georgia", serif') must not report a false mixed state, so membership
  // is tracked by normalized key while the raw mark value is preserved.
  // Whitespace-only text never switches the visible font, so it is ignored.
  const selectedFontFamilies = new Map<string, string>();
  doc.nodesBetween(selection.from, selection.to, (node) => {
    if (!node.isText) return;
    if ((node.text?.trim() ?? '') === '') return;
    const fontFamily = getFontFamilyFromMarks(node.marks);
    const key = normalizeTextControlFontKey(fontFamily);
    if (!selectedFontFamilies.has(key)) {
      selectedFontFamilies.set(key, fontFamily ?? '');
    }
  });

  const mixed = selectedFontFamilies.size > 1;
  const fontFamily =
    selectedFontFamilies.size === 1
      ? selectedFontFamilies.values().next().value ?? ''
      : '';

  return { fontFamily, mixed };
};

/** Gets the font family mark for the current selection (`''` when none or mixed). */
export const getCurrentFontFamily = (editor: Editor): string =>
  getTextControlFontFamilyState(editor).fontFamily;

/**
 * Detects whether the current selection contains any explicit `fontFamily`
 * text-style mark, **including whitespace-only text nodes**.
 *
 * This is intentionally separate from the visual state reported by
 * `getTextControlFontFamilyState` (which ignores whitespace because it never
 * changes the visible font). The format painter uses this detection so it can
 * remove formatting across the entire target selection even when the visible
 * text carries no family.
 */
export const hasExplicitTextControlFontFamily = (editor: Editor): boolean => {
  const { doc, selection, storedMarks } = editor.state;

  if (selection.empty) {
    return getFontFamilyFromMarks(storedMarks ?? selection.$head.marks()) !== null;
  }

  let found = false;
  doc.nodesBetween(selection.from, selection.to, (node) => {
    if (found || !node.isText) return;
    if (getFontFamilyFromMarks(node.marks) !== null) found = true;
  });
  return found;
};

export const getCurrentAlignment = (editor: Editor): TextControlAlignment => (
  editor.getAttributes('paragraph').textAlign ??
  editor.getAttributes('heading').textAlign ??
  'left'
);

const BULLET_LIST_STYLES: readonly TextControlBulletListStyle[] = ['disc', 'circle', 'square'];
const NUMBER_LIST_STYLES: readonly TextControlNumberListStyle[] = [
  'decimal',
  'upper-alpha',
  'lower-alpha',
  'upper-roman',
  'lower-roman',
];

const isBulletListStyle = (value: unknown): value is TextControlBulletListStyle => (
  typeof value === 'string' && BULLET_LIST_STYLES.some((style) => style === value)
);

const isNumberListStyle = (value: unknown): value is TextControlNumberListStyle => (
  typeof value === 'string' && NUMBER_LIST_STYLES.some((style) => style === value)
);

export const getCurrentBulletListStyle = (editor: Editor): TextControlBulletListStyle => {
  const value: unknown = editor.getAttributes('bulletList').listStyleType;
  return isBulletListStyle(value) ? value : 'disc';
};

export const getCurrentNumberListStyle = (editor: Editor): TextControlNumberListStyle => {
  const value: unknown = editor.getAttributes('orderedList').listStyleType;
  return isNumberListStyle(value) ? value : 'decimal';
};

export const getCurrentNumberListStart = (editor: Editor): number => {
  const start = editor.getAttributes('orderedList').start;
  return typeof start === 'number' && Number.isInteger(start) && start > 0 ? start : 1;
};

export const applyBlockStyle = (editor: Editor, style: TextControlBlockStyle): void => {
  const chain = editor.chain().focus();
  switch (style) {
    case 'heading1':
      chain.setHeading({ level: 1 }).updateAttributes('heading', { textSpacing: null }).run();
      break;
    case 'heading2':
      chain.setHeading({ level: 2 }).updateAttributes('heading', { textSpacing: null }).run();
      break;
    case 'heading3':
      chain.setHeading({ level: 3 }).updateAttributes('heading', { textSpacing: null }).run();
      break;
    case 'heading4':
      chain.setHeading({ level: 4 }).updateAttributes('heading', { textSpacing: null }).run();
      break;
    case 'pull-quote':
      chain.setParagraph().updateAttributes('paragraph', { textSpacing: 'pull-quote' }).run();
      break;
    case 'monospaced':
      chain.setParagraph().updateAttributes('paragraph', { textSpacing: 'monospaced' }).run();
      break;
    case 'no-spacing':
      chain.setParagraph().updateAttributes('paragraph', { textSpacing: 'no-spacing' }).run();
      break;
    case 'normal':
      chain.setParagraph().updateAttributes('paragraph', { textSpacing: null }).run();
      break;
    default:
      break;
  }
};

export const applyAlignment = (editor: Editor, alignment: TextControlAlignment): void => {
  editor.chain().focus().setTextAlign(alignment).run();
};

export const applyFontSize = (editor: Editor, fontSize: string): void => {
  editor.chain().focus().setFontSize(fontSize).run();
};

export const applyBulletListStyle = (editor: Editor, style: TextControlBulletListStyle): void => {
  if (!editor.isActive('bulletList')) {
    editor.chain().focus().toggleBulletList().run();
  }
  editor.chain().focus().updateAttributes('bulletList', { listStyleType: style }).run();
};

export const applyNumberListStyle = (editor: Editor, style: TextControlNumberListStyle): void => {
  if (!editor.isActive('orderedList')) {
    editor.chain().focus().toggleOrderedList().run();
  }
  editor.chain().focus().updateAttributes('orderedList', { listStyleType: style }).run();
};

export const removeBulletList = (editor: Editor): void => {
  if (editor.isActive('bulletList')) {
    editor.chain().focus().toggleBulletList().run();
  }
};

export const removeNumberList = (editor: Editor): void => {
  if (editor.isActive('orderedList')) {
    editor.chain().focus().toggleOrderedList().run();
  }
};

export const setNumberListStart = (editor: Editor, start: number): void => {
  const normalizedStart = Number.isFinite(start) ? Math.max(1, Math.trunc(start)) : 1;
  if (!editor.isActive('orderedList')) {
    editor.chain().focus().toggleOrderedList().run();
  }
  editor.chain().focus().updateAttributes('orderedList', { start: normalizedStart }).run();
};

export const startNewNumberList = (editor: Editor): void => {
  setNumberListStart(editor, 1);
};

export const continueNumberList = (editor: Editor): void => {
  if (!editor.isActive('orderedList')) {
    editor.chain().focus().toggleOrderedList().run();
  }

  const { $from } = editor.state.selection;
  for (let depth = $from.depth; depth > 0; depth -= 1) {
    const currentList = $from.node(depth);
    if (currentList.type.name !== 'orderedList') continue;

    const parent = $from.node(depth - 1);
    const currentIndex = $from.index(depth - 1);
    for (let index = currentIndex - 1; index >= 0; index -= 1) {
      const previousList = parent.child(index);
      if (previousList.type.name !== 'orderedList') continue;

      const previousStart = typeof previousList.attrs.start === 'number' ? previousList.attrs.start : 1;
      setNumberListStart(editor, previousStart + previousList.childCount);
      return;
    }
    return;
  }
};

export const insertLink = (editor: Editor, href: string, text: string, target: '_self' | '_blank'): void => {
  const normalizedHref = href.trim();
  if (!normalizedHref) {
    editor.chain().focus().unsetLink().run();
    return;
  }

  const selection = editor.state.selection;
  if (!selection.empty) {
    editor.chain().focus().extendMarkRange('link').setLink({ href: normalizedHref, target }).run();
    return;
  }

  editor.chain().focus().insertContent({
    type: 'text',
    text: text.trim() || normalizedHref,
    marks: [{ type: 'link', attrs: { href: normalizedHref, target } }],
  }).run();
};

export const isSafeLink = (href: string): boolean => /^(https?:|mailto:|tel:|#|\/)/i.test(href.trim());
