import { css } from '@emotion/css';
import { tokens } from '@fluentui/react-components';
import type { RichTextEditorVariant } from './IRichTextEditorProps';

export interface IRichTextEditorStyles {
  root: string;
  toolbar: string;
  toolbarSticky: string;
  controlsGroup: string;
  control: string;
  controlActive: string;
  controlDisabled: string;
  controlIcon: string;
  content: string;
  typography: string;
  linkEditorDropdown: string;
  linkEditor: string;
  linkEditorInput: string;
  linkEditorExternalControl: string;
  linkEditorExternalControlActive: string;
  linkEditorSave: string;
  colorSwatch: string;
  colorSwatchGrid: string;
  colorPickerActions: string;
  colorPickerInputWrap: string;
  colorPickerSentinel: string;
  fontFamilyList: string;
  fontFamilyItem: string;
  fontFamilyItemActive: string;
  bgColorTriggerIcon: string;
  bgColorTriggerSwatch: string;
  dragHandle: string;
  tableHideColumnLines: string;
  tableHideRowLines: string;
}

export const useRichTextEditorStyles = (
  variant: RichTextEditorVariant = 'default',
): IRichTextEditorStyles => {
  const isSubtle = variant === 'subtle';
  const controlMinWidth = isSubtle ? '32px' : '26px';
  const controlHeight = isSubtle ? '32px' : '26px';
  const controlIconSize = isSubtle ? '20px' : '16px';

  return {
    root: css({
      position: 'relative',
      border: `1px solid ${tokens.colorNeutralStroke2}`,
      borderRadius: tokens.borderRadiusMedium,
    }),

    toolbar: css({
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: tokens.spacingHorizontalS,
      backgroundColor: tokens.colorNeutralBackground1,
      zIndex: 1,
      borderTopLeftRadius: tokens.borderRadiusMedium,
      borderTopRightRadius: tokens.borderRadiusMedium,
      borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
      padding: isSubtle
        ? '4px'
        : `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalM}`,
      ...(isSubtle && { rowGap: 0 }),
    }),

    toolbarSticky: css({
      position: 'sticky',
      zIndex: 2,
    }),

    controlsGroup: css({
      display: 'flex',
      backgroundColor: tokens.colorNeutralBackground1,
      ...(!isSubtle && {
        '& > button': {
          borderRadius: 0,
          '&:not(:last-of-type)': {
            borderInlineEndWidth: 0,
          },
          '&:last-of-type': {
            borderStartEndRadius: tokens.borderRadiusMedium,
            borderEndEndRadius: tokens.borderRadiusMedium,
          },
          '&:first-of-type': {
            borderStartStartRadius: tokens.borderRadiusMedium,
            borderEndStartRadius: tokens.borderRadiusMedium,
          },
        },
      }),
    }),

    control: css({
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: tokens.borderRadiusMedium,
      cursor: 'default',
      border: isSubtle ? 'none' : `1px solid ${tokens.colorNeutralStroke2}`,
      minWidth: controlMinWidth,
      height: controlHeight,
      backgroundColor: isSubtle
        ? tokens.colorNeutralBackground3
        : tokens.colorNeutralBackground1,
      color: tokens.colorNeutralForeground2,
      padding: 0,
      outline: 'none',
      fontFamily: 'inherit',
      fontSize: 'inherit',
      lineHeight: 1,
      transition: 'background-color 100ms ease, color 100ms ease',
      '&[data-interactive]:not([data-disabled])': {
        cursor: 'pointer',
        '&:hover': {
          color: tokens.colorNeutralForeground1,
          backgroundColor: isSubtle
            ? tokens.colorNeutralBackground3Hover
            : tokens.colorNeutralBackground1Hover,
        },
      },
      '&:focus-visible': {
        outlineOffset: '2px',
        outline: `2px solid ${tokens.colorStrokeFocus2}`,
      },
    }),

    controlActive: css({
      backgroundColor: tokens.colorBrandBackground2,
      color: tokens.colorBrandForeground1,
      borderColor: tokens.colorBrandStroke1,
      boxShadow: `inset 0 0 0 1px ${tokens.colorBrandStroke1}`,
      fontWeight: tokens.fontWeightSemibold,
      '&:hover': {
        backgroundColor: tokens.colorBrandBackground2Hover,
      },
    }),

    controlDisabled: css({
      cursor: 'not-allowed',
      color: tokens.colorNeutralForegroundDisabled,
      backgroundColor: tokens.colorNeutralBackgroundDisabled,
    }),

    controlIcon: css({
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: controlIconSize,
      height: controlIconSize,
      flexShrink: 0,
    }),

    content: css({
      backgroundColor: tokens.colorNeutralBackground1,
      borderBottomLeftRadius: tokens.borderRadiusMedium,
      borderBottomRightRadius: tokens.borderRadiusMedium,
      '& .ProseMirror': {
        outline: 0,
        padding: tokens.spacingVerticalM + ' ' + tokens.spacingHorizontalM,
        fontFamily: tokens.fontFamilyBase,
        fontSize: tokens.fontSizeBase300,
        fontWeight: tokens.fontWeightRegular,
        lineHeight: tokens.lineHeightBase300,
        color: tokens.colorNeutralForeground1,
      },
      '& .ProseMirror > *:last-child': {
        marginBottom: 0,
      },
      '& .ProseMirror a': {
        color: tokens.colorBrandForeground1,
        textDecorationLine: 'underline',
        textDecorationColor: tokens.colorBrandStroke1,
        cursor: 'pointer',
        transition: 'color 100ms ease, text-decoration-color 100ms ease',
        '&:hover': {
          color: tokens.colorBrandForeground2Hover,
          textDecorationColor: tokens.colorBrandForeground2Hover,
        },
        '&:active': {
          color: tokens.colorBrandForeground2Pressed,
        },
        '&:visited': {
          color: tokens.colorBrandForeground1,
        },
      },
      '& .ProseMirror p.is-editor-empty:first-of-type::before': {
        content: 'attr(data-placeholder)',
        pointerEvents: 'none',
        userSelect: 'none',
        float: 'left',
        height: 0,
        color: tokens.colorNeutralForeground4,
      },
      '& div:not(.ProseMirror)': {
        zIndex: 2,
      },
      '& pre': {
        fontFamily: tokens.fontFamilyMonospace,
        borderRadius: tokens.borderRadiusMedium,
        padding: `${tokens.spacingVerticalS} ${tokens.spacingHorizontalM}`,
        backgroundColor: tokens.colorNeutralBackground3,
        color: tokens.colorNeutralForeground1,
        '& code': {
          background: 'none !important',
          color: 'inherit',
          fontSize: tokens.fontSizeBase300,
          padding: 0,
        },
      },
      // ─── Table styles ────────────────────────────────────────────────────────
      '& table': {
        borderCollapse: 'collapse',
        tableLayout: 'fixed',
        width: '100%',
        margin: `${tokens.spacingVerticalS} 0`,
        overflowY: 'hidden',
      },
      '& td, & th': {
        minWidth: '1em',
        border: `1px solid ${tokens.colorNeutralStroke2}`,
        padding: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalS}`,
        verticalAlign: 'top',
        boxSizing: 'border-box',
        position: 'relative',
        fontSize: tokens.fontSizeBase300,
        lineHeight: tokens.lineHeightBase300,
        '& > *': {
          marginBottom: 0,
        },
      },
      '& th': {
        fontWeight: tokens.fontWeightSemibold as unknown as number,
        backgroundColor: tokens.colorNeutralBackground3,
        textAlign: 'left',
      },
      '& .selectedCell::after': {
        zIndex: 2,
        position: 'absolute',
        content: '""',
        inset: 0,
        background: tokens.colorBrandBackground2,
        opacity: 0.3,
        pointerEvents: 'none',
      },
      '& .column-resize-handle': {
        position: 'absolute',
        insetInlineEnd: '-2px',
        top: 0,
        bottom: '-2px',
        width: '4px',
        backgroundColor: tokens.colorBrandStroke1,
        pointerEvents: 'none',
      },
      '& .tableWrapper': {
        padding: `1rem 0`,
        overflowX: 'auto',
      },
      '&.resize-cursor': {
        cursor: 'col-resize',
      },
      // ─── Task list styles ─────────────────────────────────────────────────
      // NOTE: TaskItem uses a NodeView — the <li> only gets data-checked, NOT
      // data-type="taskItem". Target with ul[data-type="taskList"] > li.
      '& ul[data-type="taskList"]': {
        listStyle: 'none',
        padding: 0,
        paddingInlineStart: 0,
        margin: `${tokens.spacingVerticalXS} 0`,
      },
      '& ul[data-type="taskList"] > li': {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        listStyle: 'none',
        margin: 0,
        padding: 0,
      },
      '& ul[data-type="taskList"] > li p': {
        margin: 0,
      },
      '& ul[data-type="taskList"] > li > label': {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        flexShrink: 0,
        marginInlineEnd: tokens.spacingHorizontalS,
        cursor: 'pointer',
        userSelect: 'none',
      },
      '& ul[data-type="taskList"] > li > label > input[type="checkbox"]': {
        cursor: 'pointer',
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        appearance: 'none' as any,
        width: '16px',
        height: '16px',
        minWidth: '16px',
        border: `1.5px solid ${tokens.colorNeutralStroke2}`,
        borderRadius: tokens.borderRadiusSmall,
        backgroundColor: tokens.colorNeutralBackground1,
        transition: 'background-color 100ms ease, border-color 100ms ease',
      },
      '& ul[data-type="taskList"] > li > label > input[type="checkbox"]:checked': {
        backgroundColor: tokens.colorBrandBackground,
        borderColor: tokens.colorBrandBackground,
        backgroundImage:
          "url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGZpbGw9Im5vbmUiIHZpZXdCb3g9IjAgMCAxMCA3Ij48cGF0aCBmaWxsPSIjZmZmIiBkPSJNNCA0LjU4NkwxLjcwNyAyLjI5M0ExIDEgMCAxMC4yOTMgMy43MDdsMyAzYS45OTcuOTk3IDAgMDAxLjQxNCAwbDUtNUExIDEgMCAxMDguMjkzLjI5M0w0IDQuNTg2eiIvPjwvc3ZnPg==')",
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
        backgroundSize: '10px',
      },
      '& ul[data-type="taskList"] > li > label > input[type="checkbox"]:hover:not(:checked)': {
        borderColor: tokens.colorBrandStroke1,
      },
      '& ul[data-type="taskList"] > li > div': {
        flex: '1 1 auto',
        minWidth: 0,
      },
      '& ul[data-type="taskList"] > li[data-checked="true"] > div': {
        textDecoration: 'line-through',
        color: tokens.colorNeutralForeground4,
      },
    }),

    tableHideColumnLines: css({
      '& td, & th': {
        borderLeft: 'none',
        borderRight: 'none',
      },
    }),

    tableHideRowLines: css({
      '& td, & th': {
        borderTop: 'none',
        borderBottom: 'none',
      },
    }),

    typography: css({
      padding: 0,
      margin: 0,
      '& li > p': { margin: 0 },
      '& ul li, & ol li': { marginTop: '2px' },
      '& p': {
        marginBottom: '7px',
        fontSize: tokens.fontSizeBase300,
        lineHeight: tokens.lineHeightBase300,
      },
      '& h1, & h2, & h3, & h4, & h5, & h6, & p': { marginTop: 0 },
      '& h1': {
        fontFamily: tokens.fontFamilyBase,
        fontSize: tokens.fontSizeHero800,
        fontWeight: tokens.fontWeightBold,
        lineHeight: tokens.lineHeightHero800,
      },
      '& h2': {
        fontFamily: tokens.fontFamilyBase,
        fontSize: tokens.fontSizeHero700,
        fontWeight: tokens.fontWeightSemibold,
        lineHeight: tokens.lineHeightHero700,
      },
      '& h3': {
        fontFamily: tokens.fontFamilyBase,
        fontSize: tokens.fontSizeBase600,
        fontWeight: tokens.fontWeightSemibold,
        lineHeight: tokens.lineHeightBase600,
      },
      '& h4': {
        fontFamily: tokens.fontFamilyBase,
        fontSize: tokens.fontSizeBase500,
        fontWeight: tokens.fontWeightSemibold,
        lineHeight: tokens.lineHeightBase500,
      },
      '& h5': {
        fontFamily: tokens.fontFamilyBase,
        fontSize: tokens.fontSizeBase400,
        fontWeight: tokens.fontWeightSemibold,
        lineHeight: tokens.lineHeightBase400,
      },
      '& h6': {
        fontFamily: tokens.fontFamilyBase,
        fontSize: tokens.fontSizeBase300,
        fontWeight: tokens.fontWeightSemibold,
        lineHeight: tokens.lineHeightBase300,
      },
      '& blockquote': {
        fontFamily: tokens.fontFamilyBase,
        fontStyle: 'italic',
        color: tokens.colorNeutralForeground2,
        borderInlineStart: `3px solid ${tokens.colorBrandStroke1}`,
        paddingInlineStart: tokens.spacingHorizontalM,
        margin: `${tokens.spacingVerticalS} 0`,
      },
      '& code': {
        fontFamily: tokens.fontFamilyMonospace,
        fontSize: tokens.fontSizeBase200,
        backgroundColor: tokens.colorNeutralBackground3,
        borderRadius: tokens.borderRadiusSmall,
        padding: `1px ${tokens.spacingHorizontalXS}`,
      },
    }),

    linkEditorDropdown: css({
      backgroundColor: tokens.colorNeutralBackground1,
    }),

    linkEditor: css({
      display: 'flex',
      gap: 0,
    }),

    linkEditorInput: css({
      borderStartEndRadius: 0,
      borderEndEndRadius: 0,
      borderInlineEnd: 0,
      flex: 1,
    }),

    linkEditorExternalControl: css({
      border: `1px solid ${tokens.colorNeutralStroke2}`,
      color: tokens.colorNeutralForeground1,
      height: '24px',
      width: '24px',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: tokens.borderRadiusMedium,
      backgroundColor: tokens.colorNeutralBackground1,
      cursor: 'pointer',
      padding: 0,
      outline: 'none',
    }),

    linkEditorExternalControlActive: css({
      backgroundColor: tokens.colorBrandBackground2,
      color: tokens.colorBrandForeground1,
      '&:hover': {
        backgroundColor: tokens.colorBrandBackground2Hover,
      },
    }),

    linkEditorSave: css({
      borderStartStartRadius: 0,
      borderEndStartRadius: 0,
    }),

    colorSwatch: css({
      width: '26px',
      height: '26px',
      borderRadius: tokens.borderRadiusSmall,
      border: '2px solid transparent',
      cursor: 'pointer',
      padding: 0,
      outline: 'none',
      transition: 'transform 100ms ease, box-shadow 100ms ease',
      '&:hover': {
        transform: 'scale(1.1)',
        boxShadow: `0 0 0 2px ${tokens.colorNeutralStroke1}`,
      },
      '&:focus-visible': {
        outlineOffset: '2px',
        outline: `2px solid ${tokens.colorStrokeFocus2}`,
      },
    }),

    colorSwatchGrid: css({
      display: 'grid',
      gridTemplateColumns: 'repeat(7, 1fr)',
      gap: '2px',
    }),

    colorPickerActions: css({
      display: 'flex',
      justifyContent: 'flex-end',
      gap: tokens.spacingHorizontalXS,
      marginTop: tokens.spacingVerticalS,
    }),

    colorPickerInputWrap: css({
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: tokens.spacingVerticalS,
    }),

    colorPickerSentinel: css({
      width: 0,
      height: 0,
      overflow: 'hidden',
      display: 'block',
      position: 'absolute',
    }),

    fontFamilyList: css({
      listStyleType: 'none',
      margin: 0,
      padding: `${tokens.spacingVerticalXS} 0`,
      maxHeight: '280px',
      overflowY: 'auto',
      minWidth: '200px',
    }),

    fontFamilyItem: css({
      display: 'flex',
      alignItems: 'center',
      width: '100%',
      padding: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalM}`,
      border: 'none',
      backgroundColor: 'transparent',
      color: tokens.colorNeutralForeground1,
      fontSize: tokens.fontSizeBase300,
      cursor: 'pointer',
      outline: 'none',
      textAlign: 'start',
      transition: 'background-color 100ms ease',
      '&:hover': {
        backgroundColor: tokens.colorNeutralBackground1Hover,
      },
      '&:focus-visible': {
        outlineOffset: '-2px',
        outline: `2px solid ${tokens.colorStrokeFocus2}`,
      },
    }),

    fontFamilyItemActive: css({
      backgroundColor: tokens.colorBrandBackground2,
      color: tokens.colorBrandForeground1,
      fontWeight: tokens.fontWeightSemibold as unknown as number,
      '&:hover': {
        backgroundColor: tokens.colorBrandBackground2Hover,
      },
    }),

    bgColorTriggerIcon: css({
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 2,
    }),

    bgColorTriggerSwatch: css({
      display: 'block',
      width: 14,
      height: 3,
      borderRadius: 1,
      border: '1px solid rgba(0,0,0,0.25)',
    }),

    dragHandle: css({
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: '20px',
      height: '24px',
      cursor: 'grab',
      borderRadius: tokens.borderRadiusSmall,
      color: tokens.colorNeutralForeground3,
      backgroundColor: 'transparent',
      transition: 'background-color 100ms ease, color 100ms ease',
      userSelect: 'none',
      '&:hover': {
        backgroundColor: tokens.colorNeutralBackground3Hover,
        color: tokens.colorNeutralForeground1,
      },
      '&:active': {
        cursor: 'grabbing',
      },
    }),
  };
};
