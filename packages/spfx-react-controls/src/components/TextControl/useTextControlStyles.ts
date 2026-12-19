import { useMemo } from 'react';
import { css } from '@emotion/css';
import type { CSSObject } from '@emotion/react';
import {
  colorSwatchClassNames,
  comboboxClassNames,
  dropdownClassNames,
  optionClassNames,
  swatchPickerRowClassNames,
  tokens,
} from '@fluentui/react-components';
import { DEFAULT_TEXT_CONTROL_FONT_SIZE } from './textControlHelpers';

// No scrollbar-width/scrollbar-color here: setting the standard properties
// makes Chrome ignore the ::-webkit-scrollbar rules, which would render the
// default ~11px bar instead of the intended 6px.
const editorScrollbarStyles = {
  '&::-webkit-scrollbar': { width: '6px' },
  '&::-webkit-scrollbar-track': { backgroundColor: 'transparent' },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: tokens.colorNeutralForeground3,
    backgroundClip: 'padding-box',
    border: '1px solid transparent',
    borderRadius: tokens.borderRadiusCircular,
  },
  '&::-webkit-scrollbar-thumb:hover': { backgroundColor: tokens.colorNeutralForeground1 },
  // Scroll-edge affordance for overlay scrollbars (macOS): a soft shadow at
  // the visible top/bottom edge signals "more content", using the local/scroll
  // background trick so each shadow hides itself when scrolled to that edge.
  // Cover layers must match the editor background (colorNeutralBackground1).
  backgroundImage: [
    `linear-gradient(${tokens.colorNeutralBackground1} 30%, rgba(0, 0, 0, 0))`,
    `linear-gradient(rgba(0, 0, 0, 0), ${tokens.colorNeutralBackground1} 70%)`,
    'radial-gradient(farthest-side at 50% 0, rgba(0, 0, 0, 0.10), rgba(0, 0, 0, 0))',
    'radial-gradient(farthest-side at 50% 100%, rgba(0, 0, 0, 0.10), rgba(0, 0, 0, 0))',
  ].join(', '),
  backgroundRepeat: 'no-repeat',
  backgroundSize: '100% 24px, 100% 24px, 100% 8px, 100% 8px',
  backgroundAttachment: 'local, local, scroll, scroll',
};

const BLOCK_STYLE_CONTROL_WIDTH = '9rem';
const BLOCK_STYLE_MENU_WIDTH = '18rem';
const FONT_FAMILY_CONTROL_WIDTH = '9.5rem';
const FONT_FAMILY_MENU_WIDTH = '16rem';
const FONT_SIZE_CONTROL_WIDTH = '5rem';
const FONT_COLOR_MENU_WIDTH = '18rem';
const HIGHLIGHT_COLOR_MENU_WIDTH = '18rem';
const TOOLBAR_MENU_BUTTON_WIDTH = `calc(${tokens.spacingHorizontalXXL} + ${tokens.spacingHorizontalXXL})`;
const TEXT_MENU_WIDTH = '16rem';
const START_LIST_DIALOG_WIDTH = '20rem';
const TABLE_ACCENT_MENU_WIDTH = '15rem';
const TABLE_CELL_FILL_MENU_WIDTH = '27rem';
const CONTEXTUAL_TOOLBAR_Z_INDEX = 1000;
const TEXT_CONTROL_TABLE_BORDER = 'var(--text-control-table-border-width) var(--text-control-table-border-line-style) var(--text-control-table-border-color)';

// Shared editor element styles for TextControlContent. Used by both the
// default appearance and the additive `overlay` appearance so both render
// identical typography and table styling.
const proseMirrorEditorTypography: CSSObject = {
    minHeight: 'inherit',
    outline: 'none',
    fontSize: DEFAULT_TEXT_CONTROL_FONT_SIZE,
    lineHeight: 1.4,
    '& p.is-editor-empty:first-child::before': {
      content: 'attr(data-placeholder)',
      float: 'left',
      height: 0,
      color: tokens.colorNeutralForeground4,
      pointerEvents: 'none',
    },
    '& p': {
      marginBlock: 0,
    },
    '& > *:first-child': { marginTop: 0 },
    '& > *:last-child': { marginBottom: 0 },
    '& h1': {
      fontSize: tokens.fontSizeHero800,
      lineHeight: tokens.lineHeightHero800,
      fontWeight: tokens.fontWeightBold,
    },
    '& h2': {
      fontSize: tokens.fontSizeHero700,
      lineHeight: tokens.lineHeightHero700,
      fontWeight: tokens.fontWeightSemibold,
    },
    '& h3': {
      fontSize: tokens.fontSizeBase600,
      lineHeight: tokens.lineHeightBase600,
      fontWeight: tokens.fontWeightSemibold,
    },
    '& h4': {
      fontSize: tokens.fontSizeBase500,
      lineHeight: tokens.lineHeightBase500,
      fontWeight: tokens.fontWeightSemibold,
    },
    '& p[data-text-spacing="no-spacing"], & h1[data-text-spacing="no-spacing"], & h2[data-text-spacing="no-spacing"], & h3[data-text-spacing="no-spacing"], & h4[data-text-spacing="no-spacing"]': {
      marginBlock: 0,
    },
    '& blockquote': {
      marginInline: 0,
      paddingInlineStart: tokens.spacingHorizontalL,
      borderInlineStart: `${tokens.strokeWidthThick} solid ${tokens.colorBrandStroke1}`,
      color: tokens.colorNeutralForeground2,
      fontStyle: 'italic',
    },
    '& p[data-text-spacing="pull-quote"]': {
      marginBlock: tokens.spacingVerticalL,
      paddingInlineStart: tokens.spacingHorizontalL,
      borderInlineStart: `${tokens.strokeWidthThick} solid ${tokens.colorBrandStroke1}`,
      color: tokens.colorNeutralForeground2,
      fontStyle: 'italic',
      fontSize: tokens.fontSizeBase500,
    },
    '& p[data-text-spacing="monospaced"]': { fontFamily: tokens.fontFamilyMonospace },
    '& ul, & ol': {
      paddingInlineStart: tokens.spacingHorizontalXL,
    },
    '& ul[style*="list-style-type"], & ol[style*="list-style-type"]': {
      paddingInlineStart: tokens.spacingHorizontalXL,
    },
    '& table': {
      width: '100%',
      borderCollapse: 'collapse',
      tableLayout: 'fixed',
      marginBlock: tokens.spacingVerticalM,
      '--text-control-table-accent': tokens.colorBrandBackground,
      '--text-control-table-accent-subtle': tokens.colorBrandBackground2,
      '--text-control-table-accent-foreground': tokens.colorNeutralForegroundOnBrand,
      '--text-control-table-border-width': tokens.strokeWidthThin,
      '--text-control-table-border-line-style': 'solid',
      '--text-control-table-border-color': tokens.colorNeutralStroke2,
    },
    '& th, & td': {
      minWidth: '4rem',
      padding: tokens.spacingVerticalS + ' ' + tokens.spacingHorizontalS,
      border: TEXT_CONTROL_TABLE_BORDER,
      verticalAlign: 'top',
    },
    '& th': {
      backgroundColor: tokens.colorNeutralBackground2,
      fontWeight: tokens.fontWeightSemibold,
    },
    '& table[data-table-accent="neutral"]': {
      '--text-control-table-accent': tokens.colorNeutralBackgroundInverted,
      '--text-control-table-accent-subtle': tokens.colorNeutralBackground3,
      '--text-control-table-accent-foreground': tokens.colorNeutralForegroundInverted,
    },
    '& table[data-table-accent="red"]': {
      '--text-control-table-accent': tokens.colorPaletteRedBackground3,
      '--text-control-table-accent-subtle': tokens.colorPaletteRedBackground1,
      '--text-control-table-accent-foreground': tokens.colorNeutralForegroundOnBrand,
    },
    '& table[data-table-accent="green"]': {
      '--text-control-table-accent': tokens.colorPaletteGreenBackground3,
      '--text-control-table-accent-subtle': tokens.colorPaletteGreenBackground1,
      '--text-control-table-accent-foreground': tokens.colorNeutralForegroundOnBrand,
    },
    '& table[data-table-accent="purple"]': {
      '--text-control-table-accent': tokens.colorPaletteBerryBackground3,
      '--text-control-table-accent-subtle': tokens.colorPaletteBerryBackground1,
      '--text-control-table-accent-foreground': tokens.colorNeutralForegroundOnBrand,
    },
    '& table[data-table-accent="orange"]': {
      '--text-control-table-accent': tokens.colorPaletteMarigoldBackground3,
      '--text-control-table-accent-subtle': tokens.colorPaletteMarigoldBackground1,
      '--text-control-table-accent-foreground': tokens.colorNeutralForegroundOnBrand,
    },
    '& table[data-border-weight="medium"]': {
      '--text-control-table-border-width': tokens.strokeWidthThick,
    },
    '& table[data-border-weight="thick"]': {
      '--text-control-table-border-width': tokens.strokeWidthThicker,
    },
    '& table[data-border-line-style="dashed"]': {
      '--text-control-table-border-line-style': 'dashed',
    },
    '& table[data-border-line-style="dotted"]': {
      '--text-control-table-border-line-style': 'dotted',
    },
    '& table[data-border-line-style="double"]': {
      '--text-control-table-border-line-style': 'double',
    },
    '& table[data-border-color="brand"]': {
      '--text-control-table-border-color': tokens.colorBrandStroke1,
    },
    '& table[data-border-color="red"]': {
      '--text-control-table-border-color': tokens.colorPaletteRedBackground3,
    },
    '& table[data-border-color="green"]': {
      '--text-control-table-border-color': tokens.colorPaletteGreenBackground3,
    },
    '& table[data-border-color="purple"]': {
      '--text-control-table-border-color': tokens.colorPaletteBerryBackground3,
    },
    '& table[data-border-color="orange"]': {
      '--text-control-table-border-color': tokens.colorPaletteMarigoldBackground3,
    },
    '& table[data-table-style="plain"] th': {
      backgroundColor: 'transparent',
    },
    '& table[data-table-style="subtle-header"] tr:first-of-type > *': {
      borderBlockEndColor: 'var(--text-control-table-accent)',
      borderBlockEndWidth: tokens.strokeWidthThick,
      backgroundColor: 'var(--text-control-table-accent-subtle)',
      fontWeight: tokens.fontWeightSemibold,
    },
    '& table[data-table-style="header"] tr:first-of-type > *': {
      backgroundColor: 'var(--text-control-table-accent)',
      color: 'var(--text-control-table-accent-foreground)',
      fontWeight: tokens.fontWeightSemibold,
    },
    '& table[data-table-style="alternating-rows"] tr:nth-of-type(even) > *': {
      backgroundColor: 'var(--text-control-table-accent-subtle)',
    },
    '& table[data-table-style="column-header"] tr > *:first-of-type': {
      backgroundColor: 'var(--text-control-table-accent)',
      color: 'var(--text-control-table-accent-foreground)',
      fontWeight: tokens.fontWeightSemibold,
    },
    '& table[data-table-alignment="left"]': {
      marginInlineStart: 0,
      marginInlineEnd: 'auto',
    },
    '& table[data-table-alignment="center"]': {
      marginInlineStart: 'auto',
      marginInlineEnd: 'auto',
    },
    '& table[data-table-alignment="right"]': {
      marginInlineStart: 'auto',
      marginInlineEnd: 0,
    },
    '& th[data-cell-vertical-align="top"], & td[data-cell-vertical-align="top"]': {
      verticalAlign: 'top',
    },
    '& th[data-cell-vertical-align="middle"], & td[data-cell-vertical-align="middle"]': {
      verticalAlign: 'middle',
    },
    '& th[data-cell-vertical-align="bottom"], & td[data-cell-vertical-align="bottom"]': {
      verticalAlign: 'bottom',
    },
    '& th[data-cell-fill="brand"], & td[data-cell-fill="brand"]': {
      backgroundColor: tokens.colorBrandBackground2,
    },
    '& th[data-cell-fill="neutral"], & td[data-cell-fill="neutral"]': {
      backgroundColor: tokens.colorNeutralBackground3,
    },
    '& th[data-cell-fill="red"], & td[data-cell-fill="red"]': {
      backgroundColor: tokens.colorPaletteRedBackground1,
    },
    '& th[data-cell-fill="green"], & td[data-cell-fill="green"]': {
      backgroundColor: tokens.colorPaletteGreenBackground1,
    },
    '& th[data-cell-fill="purple"], & td[data-cell-fill="purple"]': {
      backgroundColor: tokens.colorPaletteBerryBackground1,
    },
    '& th[data-cell-fill="orange"], & td[data-cell-fill="orange"]': {
      backgroundColor: tokens.colorPaletteMarigoldBackground1,
    },
    '& table:not([data-border-style="bordered"]) th, & table:not([data-border-style="bordered"]) td': {
      border: 'none',
    },
    '& table[data-border-style="top"] tr:first-of-type > *': {
      borderBlockStart: TEXT_CONTROL_TABLE_BORDER,
    },
    '& table[data-border-style="bottom"] tr:last-of-type > *': {
      borderBlockEnd: TEXT_CONTROL_TABLE_BORDER,
    },
    '& table[data-border-style="left"] tr > *:first-of-type': {
      borderInlineStart: TEXT_CONTROL_TABLE_BORDER,
    },
    '& table[data-border-style="right"] tr > *:last-of-type': {
      borderInlineEnd: TEXT_CONTROL_TABLE_BORDER,
    },
    '& table[data-border-style="outside"] tr:first-of-type > *': {
      borderBlockStart: TEXT_CONTROL_TABLE_BORDER,
    },
    '& table[data-border-style="outside"] tr:last-of-type > *': {
      borderBlockEnd: TEXT_CONTROL_TABLE_BORDER,
    },
    '& table[data-border-style="outside"] tr > *:first-of-type': {
      borderInlineStart: TEXT_CONTROL_TABLE_BORDER,
    },
    '& table[data-border-style="outside"] tr > *:last-of-type': {
      borderInlineEnd: TEXT_CONTROL_TABLE_BORDER,
    },
    '& table[data-border-style="inside"] tr + tr > *, & table[data-border-style="horizontal"] tr + tr > *': {
      borderBlockStart: TEXT_CONTROL_TABLE_BORDER,
    },
    '& table[data-border-style="inside"] tr > * + *, & table[data-border-style="vertical"] tr > * + *': {
      borderInlineStart: TEXT_CONTROL_TABLE_BORDER,
    },
    '& img': { maxWidth: '100%' },
    '& a': { color: tokens.colorBrandForeground1 },
    '& code': {
      paddingInline: tokens.spacingHorizontalXXS,
      borderRadius: tokens.borderRadiusSmall,
      backgroundColor: tokens.colorNeutralBackground3,
      fontFamily: tokens.fontFamilyMonospace,
    },
    '& pre': {
      padding: tokens.spacingVerticalM,
      borderRadius: tokens.borderRadiusMedium,
      backgroundColor: tokens.colorNeutralBackground3,
      overflowX: 'auto',
    },
    '& .selectedCell': { backgroundColor: tokens.colorBrandBackground2 },
    '& .column-resize-handle': {
      position: 'absolute',
      insetBlock: 0,
      insetInlineEnd: -2,
      width: tokens.strokeWidthThick,
      backgroundColor: tokens.colorBrandBackground,
    },
};

export const useTextControlStyles = () => useMemo(() => ({
  root: css({
    position: 'relative',
    width: '100%',
    minWidth: 0,
    boxSizing: 'border-box',
    overflow: 'visible',
    color: tokens.colorNeutralForeground1,
  }),
  toolbar: css({
    position: 'relative',
    zIndex: 20,
    display: 'flex',
    alignItems: 'center',
    alignSelf: 'flex-start',
    width: 'fit-content',
    maxWidth: '100%',
    minHeight: tokens.spacingVerticalXXXL,
    boxSizing: 'border-box',
    marginBlockEnd: `calc(${tokens.strokeWidthThin} * -1)`,
    paddingBlock: tokens.spacingVerticalXS,
    paddingInline: tokens.spacingHorizontalS,
    border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusMedium,
    boxShadow: tokens.shadow8,
    backgroundColor: tokens.colorNeutralBackground1,
  }),
  // Thin visible horizontal scrollbar: when the toolbar overflows (e.g. in a
  // narrow container), users need the bar to discover the hidden commands.
  // No scrollbar-width — Chrome would ignore ::-webkit-scrollbar and render
  // the default bar instead.
  toolbarViewport: css({
    width: 'max-content',
    maxWidth: '100%',
    overflowX: 'auto',
    overflowY: 'hidden',
    '&::-webkit-scrollbar': { height: '6px' },
    '&::-webkit-scrollbar-track': { backgroundColor: 'transparent' },
    '&::-webkit-scrollbar-thumb': {
      backgroundColor: tokens.colorNeutralForeground3,
      backgroundClip: 'padding-box',
      border: '1px solid transparent',
      borderRadius: tokens.borderRadiusCircular,
    },
    '&::-webkit-scrollbar-thumb:hover': { backgroundColor: tokens.colorNeutralForeground1 },
  }),
  contextualTableToolbar: css({
    zIndex: CONTEXTUAL_TOOLBAR_Z_INDEX,
    maxWidth: '100%',
    marginBlockEnd: 0,
  }),
  content: css({
    minWidth: 0,
    minHeight: '12rem',
    padding: tokens.spacingVerticalXL,
    boxSizing: 'border-box',
    // Set on the wrapper (not the inner .ProseMirror) so a host-provided
    // `fontFamily` inline style on this element also reaches the editor.
    fontFamily: tokens.fontFamilyBase,
    border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusMedium,
    backgroundColor: tokens.colorNeutralBackground1,
    outline: 'none',
    overflowY: 'auto',
    ...editorScrollbarStyles,
    '&[data-editable="true"]': {
      borderColor: tokens.colorBrandStroke1,
      borderWidth: tokens.strokeWidthThick,
    },
    '&:focus-within': {
      borderColor: tokens.colorBrandStroke1,
      borderWidth: tokens.strokeWidthThick,
    },
    '& .ProseMirror': proseMirrorEditorTypography,
  }),
  // Additive overlay appearance for TextControlContent: no opaque surface of
  // its own, so a host-provided contentBackground (transparent, solid, or
  // alpha) is painted exactly once by the consumer. Default text is white;
  // authored inline colors win because they are applied to the styled element
  // itself rather than the wrapper.
  contentOverlay: css({
    minWidth: 0,
    padding: tokens.spacingVerticalXL,
    boxSizing: 'border-box',
    // Set on the wrapper (not the inner .ProseMirror) so a host-provided
    // `fontFamily` inline style on this element also reaches the editor.
    fontFamily: tokens.fontFamilyBase,
    color: '#fff',
    outline: 'none',
    backgroundColor: 'transparent',
    '&::-webkit-scrollbar': { width: '6px' },
    '&::-webkit-scrollbar-track': { backgroundColor: 'transparent' },
    '&::-webkit-scrollbar-thumb': {
      backgroundColor: 'rgba(255, 255, 255, 0.4)',
      backgroundClip: 'padding-box',
      border: '1px solid transparent',
      borderRadius: tokens.borderRadiusCircular,
    },
    '&::-webkit-scrollbar-thumb:hover': { backgroundColor: 'rgba(255, 255, 255, 0.7)' },
    '&:focus-within': {
      outline: `${tokens.strokeWidthThick} solid ${tokens.colorBrandStroke1}`,
      outlineOffset: `-${tokens.strokeWidthThick}`,
      borderRadius: tokens.borderRadiusMedium,
    },
    '& .ProseMirror': proseMirrorEditorTypography,
    '& p.is-editor-empty:first-child::before': {
      color: 'rgba(255, 255, 255, 0.6)',
    },
    '& a': { color: '#fff' },
    '& code': { backgroundColor: 'rgba(255, 255, 255, 0.2)' },
    '& pre': { backgroundColor: 'rgba(255, 255, 255, 0.2)' },
    '& th': { backgroundColor: 'rgba(255, 255, 255, 0.15)' },
    '--text-control-table-border-color': 'rgba(255, 255, 255, 0.6)',
  }),
  toolbarButton: css({
    minWidth: `calc(${tokens.spacingHorizontalXXL} + ${tokens.spacingHorizontalXS})`,
    height: tokens.spacingVerticalXXL,
    borderColor: 'transparent',
    backgroundColor: 'transparent',
    color: tokens.colorNeutralForeground1,
    '&:hover': {
      borderColor: 'transparent',
      backgroundColor: tokens.colorNeutralBackground3,
    },
    '&[aria-pressed="true"]': {
      borderColor: 'transparent',
      backgroundColor: tokens.colorNeutralBackground3,
      color: tokens.colorBrandForeground1,
    },
    '&[aria-expanded="true"]': {
      borderColor: 'transparent',
      backgroundColor: tokens.colorNeutralBackground3,
      color: tokens.colorBrandForeground1,
    },
  }),
  toolbarMenuButton: css({
    width: `${TOOLBAR_MENU_BUTTON_WIDTH} !important`,
    minWidth: `${TOOLBAR_MENU_BUTTON_WIDTH} !important`,
    maxWidth: `${TOOLBAR_MENU_BUTTON_WIDTH} !important`,
    paddingInline: `${tokens.spacingHorizontalXXS} !important`,
    columnGap: tokens.spacingHorizontalXXS,
  }),
  textMenuPopover: css({
    width: `${TEXT_MENU_WIDTH} !important`,
    minWidth: `${TEXT_MENU_WIDTH} !important`,
    maxWidth: 'calc(100vw - 2rem)',
    boxShadow: tokens.shadow16,
  }),
  textMenuHeader: css({
    color: tokens.colorNeutralForeground1,
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
  }),
  textMenuItem: css({
    minHeight: tokens.spacingVerticalXXXL,
    borderRadius: tokens.borderRadiusMedium,
  }),
  startListDialogSurface: css({
    width: `${START_LIST_DIALOG_WIDTH} !important`,
    maxWidth: 'calc(100vw - 2rem)',
  }),
  blockStyleControl: css({
    width: `${BLOCK_STYLE_CONTROL_WIDTH} !important`,
    minWidth: `${BLOCK_STYLE_CONTROL_WIDTH} !important`,
    maxWidth: `${BLOCK_STYLE_CONTROL_WIDTH} !important`,
    flex: `0 0 ${BLOCK_STYLE_CONTROL_WIDTH} !important`,
    [`& .${dropdownClassNames.button}`]: {
      width: '100%',
      minHeight: tokens.spacingVerticalXXL,
      paddingInline: tokens.spacingHorizontalS,
      borderColor: 'transparent',
      borderRadius: tokens.borderRadiusMedium,
      backgroundColor: 'transparent',
      fontSize: tokens.fontSizeBase400,
    },
    [`& .${dropdownClassNames.button}[aria-expanded="true"]`]: {
      backgroundColor: tokens.colorNeutralBackground3,
    },
  }),
  blockStyleListbox: css({
    width: `${BLOCK_STYLE_MENU_WIDTH} !important`,
    minWidth: `${BLOCK_STYLE_MENU_WIDTH} !important`,
    maxWidth: 'calc(100vw - 2rem)',
    maxHeight: 'calc(100vh - 4rem)',
    overflowY: 'auto',
    padding: tokens.spacingVerticalXS,
    boxShadow: tokens.shadow16,
  }),
  blockStyleOption: css({
    minHeight: tokens.spacingVerticalXXXL,
    paddingBlock: tokens.spacingVerticalXS,
    paddingInline: tokens.spacingHorizontalS,
    borderRadius: tokens.borderRadiusMedium,
    [`&[aria-selected="true"], &[data-activedescendant-focusvisible]`]: {
      backgroundColor: tokens.colorNeutralBackground3,
    },
    [`& .${optionClassNames.checkIcon}`]: {
      alignSelf: 'flex-start',
      marginBlockStart: tokens.spacingVerticalSNudge,
    },
  }),
  blockStylePreview: css({
    display: 'block',
    width: '100%',
    color: tokens.colorNeutralForeground1,
  }),
  fontFamilyControl: css({
    width: `${FONT_FAMILY_CONTROL_WIDTH} !important`,
    minWidth: `${FONT_FAMILY_CONTROL_WIDTH} !important`,
    maxWidth: `${FONT_FAMILY_CONTROL_WIDTH} !important`,
    flex: `0 0 ${FONT_FAMILY_CONTROL_WIDTH} !important`,
    [`& .${dropdownClassNames.button}`]: {
      width: '100%',
      minHeight: tokens.spacingVerticalXXL,
      paddingInline: tokens.spacingHorizontalS,
      borderColor: 'transparent',
      borderRadius: tokens.borderRadiusMedium,
      backgroundColor: 'transparent',
      fontSize: tokens.fontSizeBase400,
    },
    [`& .${dropdownClassNames.button}[aria-expanded="true"]`]: {
      backgroundColor: tokens.colorNeutralBackground3,
    },
  }),
  fontFamilyListbox: css({
    width: `${FONT_FAMILY_MENU_WIDTH} !important`,
    minWidth: `${FONT_FAMILY_MENU_WIDTH} !important`,
    maxWidth: 'calc(100vw - 2rem)',
    maxHeight: 'calc(100vh - 4rem)',
    overflowY: 'auto',
    padding: tokens.spacingVerticalXS,
    boxShadow: tokens.shadow16,
  }),
  fontFamilyGroupHeading: css({
    paddingBlock: `${tokens.spacingVerticalXS} ${tokens.spacingVerticalXXS}`,
    paddingInline: tokens.spacingHorizontalS,
    color: tokens.colorNeutralForeground2,
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
  }),
  fontFamilyOption: css({
    minHeight: tokens.spacingVerticalXXXL,
    paddingBlock: tokens.spacingVerticalXS,
    paddingInline: tokens.spacingHorizontalS,
    borderRadius: tokens.borderRadiusMedium,
  }),
  fontFamilyOptionLabel: css({
    display: 'block',
    width: '100%',
    color: tokens.colorNeutralForeground1,
  }),
  fontSizeControl: css({
    width: `${FONT_SIZE_CONTROL_WIDTH} !important`,
    minWidth: `${FONT_SIZE_CONTROL_WIDTH} !important`,
    maxWidth: `${FONT_SIZE_CONTROL_WIDTH} !important`,
    flex: `0 0 ${FONT_SIZE_CONTROL_WIDTH} !important`,
    minHeight: tokens.spacingVerticalXXL,
    [`& .${comboboxClassNames.input}`]: {
      width: '100%',
      minWidth: 0,
      textAlign: 'center',
      fontSize: tokens.fontSizeBase400,
    },
  }),
  fontSizeListbox: css({
    width: `${FONT_SIZE_CONTROL_WIDTH} !important`,
    minWidth: `${FONT_SIZE_CONTROL_WIDTH} !important`,
    maxWidth: `${FONT_SIZE_CONTROL_WIDTH} !important`,
    maxHeight: 'calc(100vh - 4rem)',
    padding: tokens.spacingVerticalXS,
    boxShadow: tokens.shadow16,
  }),
  fontSizeOption: css({
    display: 'grid',
    gridTemplateColumns: `${tokens.spacingHorizontalL} minmax(0, 1fr) ${tokens.spacingHorizontalL}`,
    columnGap: tokens.spacingHorizontalXXS,
    height: tokens.spacingVerticalXXXL,
    minHeight: tokens.spacingVerticalXXXL,
    maxHeight: tokens.spacingVerticalXXXL,
    paddingBlock: '0 !important',
    paddingInline: `${tokens.spacingHorizontalXS} !important`,
    borderRadius: tokens.borderRadiusMedium,
    '&::after': {
      content: '""',
      gridColumn: 3,
    },
    [`& .${optionClassNames.checkIcon}`]: {
      gridColumn: 1,
      marginInline: 0,
    },
    [`&[aria-selected="true"], &[data-activedescendant-focusvisible]`]: {
      backgroundColor: tokens.colorNeutralBackground3,
    },
  }),
  fontSizeOptionText: css({
    gridColumn: 2,
    width: '100%',
    textAlign: 'center',
    fontSize: `${tokens.fontSizeBase300} !important`,
    lineHeight: `${tokens.lineHeightBase300} !important`,
  }),
  colorButtonGroup: css({
    flexShrink: 0,
    borderRadius: tokens.borderRadiusMedium,
    overflow: 'hidden',
  }),
  colorPrimaryButton: css({
    minWidth: `calc(${tokens.spacingHorizontalXXL} + ${tokens.spacingHorizontalXS})`,
    height: tokens.spacingVerticalXXL,
    borderRadius: tokens.borderRadiusNone,
    color: tokens.colorNeutralForeground1,
  }),
  colorMenuButton: css({
    width: tokens.spacingHorizontalXXL,
    minWidth: tokens.spacingHorizontalXXL,
    height: tokens.spacingVerticalXXL,
    paddingInline: 0,
    borderRadius: tokens.borderRadiusNone,
    color: tokens.colorNeutralForeground1,
    '&[aria-expanded="true"]': {
      backgroundColor: tokens.colorNeutralBackground3,
    },
  }),
  colorIcon: css({
    position: 'relative',
    width: tokens.spacingHorizontalXXL,
    height: tokens.spacingVerticalXXL,
  }),
  colorIndicator: css({
    position: 'absolute',
    insetInline: tokens.spacingHorizontalXXS,
    insetBlockEnd: 0,
    height: tokens.strokeWidthThickest,
    border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStrokeAccessible}`,
    borderRadius: tokens.borderRadiusSmall,
  }),
  colorPickerSurface: css({
    boxSizing: 'border-box',
    maxWidth: 'calc(100vw - 2rem)',
    padding: tokens.spacingVerticalM,
  }),
  fontColorPickerSurface: css({
    width: `${FONT_COLOR_MENU_WIDTH} !important`,
  }),
  highlightColorPickerSurface: css({
    width: `${HIGHLIGHT_COLOR_MENU_WIDTH} !important`,
  }),
  colorPickerTitle: css({
    marginBlockEnd: tokens.spacingVerticalS,
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
  }),
  colorPickerSection: css({
    paddingBlock: tokens.spacingVerticalXS,
    borderBlockStart: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
  }),
  palette: css({
    paddingBlock: tokens.spacingVerticalXS,
    rowGap: `${tokens.spacingVerticalS} !important`,
    [`& .${swatchPickerRowClassNames.root}`]: {
      columnGap: `${tokens.spacingHorizontalXS} !important`,
    },
  }),
  colorSwatch: css({
    width: `${tokens.spacingHorizontalXXXL} !important`,
    height: `${tokens.spacingHorizontalXXXL} !important`,
    borderColor: tokens.colorNeutralStrokeAccessible,
    [`&.${colorSwatchClassNames.root}`]: {
      borderRadius: tokens.borderRadiusCircular,
    },
  }),
  automaticColorButton: css({
    width: '100%',
    minHeight: tokens.spacingVerticalXXXL,
    justifyContent: 'flex-start !important',
    paddingInline: tokens.spacingHorizontalS,
    fontSize: tokens.fontSizeBase300,
  }),
  automaticColorSwatch: css({
    width: '1.25rem',
    height: '1.25rem',
    border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke1}`,
    borderRadius: tokens.borderRadiusCircular,
    background: `linear-gradient(135deg, transparent 42%, ${tokens.colorNeutralForeground1} 43%, ${tokens.colorNeutralForeground1} 57%, transparent 58%), ${tokens.colorNeutralBackground1}`,
  }),
  customColorButton: css({
    width: '100%',
    minHeight: tokens.spacingVerticalXXXL,
    justifyContent: 'flex-start !important',
    paddingInline: tokens.spacingHorizontalS,
    borderBlockStart: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
    borderRadius: 0,
    fontSize: tokens.fontSizeBase300,
  }),
  tableGrid: css({
    display: 'grid',
    gridTemplateColumns: 'repeat(10, 1.5rem)',
    gap: tokens.spacingHorizontalXXS,
    padding: tokens.spacingVerticalS,
  }),
  tableCell: css({
    width: '1.5rem',
    minWidth: '1.5rem',
    height: '1.5rem',
    padding: 0,
    border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
    backgroundColor: tokens.colorNeutralBackground1,
    '&:hover, &:focus-visible': { backgroundColor: tokens.colorBrandBackground2 },
  }),
  tableStyleButton: css({
    width: '8.5rem !important',
    minWidth: '8.5rem !important',
    maxWidth: '8.5rem !important',
    justifyContent: 'space-between !important',
    paddingInline: `${tokens.spacingHorizontalS} !important`,
  }),
  tableColorPopover: css({
    width: TABLE_ACCENT_MENU_WIDTH,
    maxWidth: 'calc(100vw - 2rem)',
    padding: tokens.spacingVerticalM,
    boxShadow: tokens.shadow16,
  }),
  tableColorPalette: css({
    rowGap: `${tokens.spacingVerticalS} !important`,
    [`& .${swatchPickerRowClassNames.root}`]: {
      columnGap: `${tokens.spacingHorizontalXS} !important`,
    },
  }),
  tableColorSwatch: css({
    width: `${tokens.spacingHorizontalXXXL} !important`,
    height: `${tokens.spacingHorizontalXXXL} !important`,
    borderColor: tokens.colorNeutralStrokeAccessible,
    [`&.${colorSwatchClassNames.root}`]: {
      borderRadius: tokens.borderRadiusCircular,
    },
  }),
  tableCellFillPopover: css({
    width: TABLE_CELL_FILL_MENU_WIDTH,
    maxWidth: 'calc(100vw - 2rem)',
    padding: 0,
    boxShadow: tokens.shadow16,
  }),
  tableCellFillResetButton: css({
    width: '100%',
    minHeight: tokens.spacingVerticalXXXL,
    justifyContent: 'flex-start !important',
    paddingInline: tokens.spacingHorizontalM,
    borderBlockEnd: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusNone,
  }),
  tableCellFillSection: css({
    paddingBlock: tokens.spacingVerticalM,
    paddingInline: tokens.spacingHorizontalM,
    borderBlockEnd: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStroke2}`,
  }),
  tableCellFillCustomButton: css({
    width: '100%',
    minHeight: tokens.spacingVerticalXXXL,
    justifyContent: 'flex-start !important',
    paddingInline: tokens.spacingHorizontalM,
    borderRadius: tokens.borderRadiusNone,
  }),
  tableBorderPopover: css({
    width: '18rem',
    maxWidth: 'calc(100vw - 2rem)',
    padding: tokens.spacingVerticalM,
    boxShadow: tokens.shadow16,
  }),
  tableBorderGrid: css({
    display: 'grid',
    gridTemplateColumns: 'repeat(5, 1fr)',
    gap: tokens.spacingHorizontalXS,
  }),
  tableBorderPresetButton: css({
    minWidth: tokens.spacingHorizontalXXXL,
    height: tokens.spacingHorizontalXXXL,
    padding: 0,
    borderColor: 'transparent',
  }),
  tableBorderPresetButtonSelected: css({
    color: tokens.colorBrandForeground1,
    outline: `${tokens.strokeWidthThick} solid ${tokens.colorNeutralStrokeAccessible}`,
    outlineOffset: `calc(${tokens.strokeWidthThin} * -1)`,
  }),
  tableBorderPropertyButton: css({
    width: '100%',
    minHeight: tokens.spacingVerticalXXXL,
    justifyContent: 'flex-start !important',
    paddingInline: tokens.spacingHorizontalS,
  }),
  tableBorderColorIndicator: css({
    width: tokens.spacingHorizontalL,
    height: tokens.spacingHorizontalL,
    border: `${tokens.strokeWidthThin} solid ${tokens.colorNeutralStrokeAccessible}`,
    borderRadius: tokens.borderRadiusCircular,
  }),
  tableBorderResetButton: css({
    width: '100%',
    minHeight: tokens.spacingVerticalXXXL,
    justifyContent: 'flex-start !important',
    paddingInline: tokens.spacingHorizontalS,
  }),
  tableCellAlignmentPopover: css({
    width: '10rem',
    maxWidth: 'calc(100vw - 2rem)',
    padding: tokens.spacingVerticalM,
    boxShadow: tokens.shadow16,
  }),
  tableAlignmentGrid: css({
    display: 'grid !important',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: tokens.spacingHorizontalXS,
  }),
  tableAlignmentButton: css({
    minWidth: tokens.spacingHorizontalXXXL,
    height: tokens.spacingHorizontalXXXL,
    padding: 0,
  }),
  tableAlternativeTextDialog: css({
    width: '28rem !important',
    maxWidth: 'calc(100vw - 2rem)',
  }),
  linkDialog: css({ minWidth: '22rem' }),
  linkRow: css({ display: 'flex', gap: tokens.spacingHorizontalS, alignItems: 'center' }),
  imageInput: css({ display: 'none' }),
}), []);
