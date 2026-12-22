import * as React from "react";
import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";
import type { CallToActionGroupAlignment } from "./ICallToActionGroupProps";
import type {
  CallToActionAppearance,
  CallToActionSize,
} from "./ICallToActionItem";

export interface IUseCallToActionGroupStylesResult {
  group: (narrow: boolean, fullWidthWhenNarrow: boolean | undefined) => string;
  action: (narrow: boolean, fullWidthWhenNarrow: boolean | undefined) => string;
  /**
   * Semantic-anchor classes that present URL navigation with the Fluent
   * button look. JUSTIFIED (architecture audit): Fluent `Button as="a"`
   * was evaluated and rejected for this branch — in @fluentui/react-button
   * 9.74.x it strips `href` from disabled anchors, while this control's
   * tested behaviour keeps the navigable href on suppressed items.
   */
  buttonAnchor: (
    appearance: CallToActionAppearance,
    size: CallToActionSize,
  ) => string;
  /**
   * Inline style that lets the Fluent `Button` grow vertically (min-height
   * instead of a fixed height) so long labels wrap to multiple lines
   * instead of clipping at narrow container widths.
   */
  hostActionButtonStyle: (size: CallToActionSize) => React.CSSProperties;
  /** Non-interactive placeholder shown for navigating items in edit mode. */
  inertAction: string;
  editorForm: string;
  editorActions: string;
  editorList: string;
  /** Card surface wrapping each editable row in the editor list. */
  editorCard: string;
  editorRow: string;
  /** Editable row while it is being dragged. */
  editorRowDragging: string;
  editorLabel: string;
  icon: string;
  editorHint: string;
  /** Live preview container inside the editor form. */
  editorPreview: string;
  /** Caption above the preview surface. */
  editorPreviewLabel: string;
  /**
   * Non-interactive surface rendering the preview item: dashed token border
   * on a neutral surface, pointer input disabled (the container is also
   * `inert` and `aria-hidden`).
   */
  editorPreviewSurface: string;
  /**
   * Left-aligned, wrap-safe layout for the visible-labeled Add button:
   * anchored to the start edge (RTL-aware) and capped to the container so
   * it stays usable at narrow widths.
   */
  addButton: string;
  /**
   * Edit-mode section header: one row with the group title on the start
   * edge and the Add button on the end edge; the defined actions list
   * renders below it.
   */
  editorHeader: string;
  /** Title text of the edit-mode section header. */
  editorHeaderTitle: string;
}

const JUSTIFICATIONS: Record<CallToActionGroupAlignment, string> = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
};

/**
 * Emotion styles for CallToActionGroup. All spacing, radii and colors come
 * from the Fluent UI v9 `tokens` object — never direct Fluent CSS variables.
 */
export const useCallToActionGroupStyles = (
  alignment: CallToActionGroupAlignment = "start",
): IUseCallToActionGroupStylesResult =>
  React.useMemo(() => {
    const group = (narrow: boolean, fullWidthWhenNarrow: boolean | undefined) =>
      css({
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: JUSTIFICATIONS[alignment],
        gap: tokens.spacingVerticalS,
        columnGap: tokens.spacingHorizontalS,
        width: "100%",
        maxWidth: "100%",
        ...(narrow && fullWidthWhenNarrow
          ? { flexDirection: "column" as const, alignItems: "stretch" as const }
          : {}),
      });

    const action = (
      narrow: boolean,
      fullWidthWhenNarrow: boolean | undefined,
    ) =>
      css({
        maxWidth: "100%",
        minWidth: 0,
        ...(narrow && fullWidthWhenNarrow ? { width: "100%" } : {}),
        // Labels wrap instead of forcing horizontal overflow.
        whiteSpace: "normal",
        textAlign:
          narrow && fullWidthWhenNarrow ? ("center" as const) : undefined,
      });

    // Buttons carry these as a **minimum** height: long labels wrap to
    // multiple lines and the button grows vertically instead of clipping.
    const BUTTON_HEIGHTS: Record<CallToActionSize, string> = {
      small: "24px",
      medium: "32px",
      large: "40px",
    };

    // Vertical breathing room for wrapped host-action (Fluent Button) labels
    // once the fixed Fluent height is lifted via `height: 'auto'`.
    const HOST_BUTTON_WRAP_PADDING: Record<CallToActionSize, string> = {
      small: tokens.spacingVerticalXXS,
      medium: tokens.spacingVerticalXS,
      large: tokens.spacingVerticalS,
    };

    /**
     * Presents a navigation anchor with the Fluent button look. Colors,
     * radii and spacing come exclusively from the Fluent `tokens` object
     * (never CSS variables directly), including the hover/pressed states.
     */
    const BUTTON_APPEARANCES: Record<
      CallToActionAppearance,
      {
        background: string;
        hover: string;
        pressed: string;
        foreground: string;
        border?: string;
      }
    > = {
      primary: {
        background: tokens.colorBrandBackground,
        hover: tokens.colorBrandBackgroundHover,
        pressed: tokens.colorBrandBackgroundPressed,
        foreground: tokens.colorNeutralForegroundOnBrand,
      },
      secondary: {
        background: tokens.colorNeutralBackground1,
        hover: tokens.colorNeutralBackground2,
        pressed: tokens.colorNeutralBackground3,
        foreground: tokens.colorNeutralForeground1,
        border: tokens.colorTransparentStroke,
      },
      outline: {
        background: "transparent",
        hover: tokens.colorNeutralBackground2,
        pressed: tokens.colorNeutralBackground3,
        foreground: tokens.colorNeutralForeground1,
        border: tokens.colorNeutralStroke2,
      },
      subtle: {
        background: "transparent",
        hover: tokens.colorNeutralBackground2,
        pressed: tokens.colorNeutralBackground3,
        foreground: tokens.colorNeutralForeground1,
      },
      transparent: {
        background: "transparent",
        hover: tokens.colorNeutralBackground2,
        pressed: tokens.colorNeutralBackground3,
        foreground: tokens.colorNeutralForeground1,
      },
    };

    const BUTTON_FONT_SIZES: Record<CallToActionSize, string> = {
      small: tokens.fontSizeBase200,
      medium: tokens.fontSizeBase300,
      large: tokens.fontSizeBase400,
    };

    const buttonAnchor = (
      appearance: CallToActionAppearance,
      size: CallToActionSize,
    ): string => {
      const palette =
        BUTTON_APPEARANCES[appearance] ?? BUTTON_APPEARANCES.primary;
      return css({
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: tokens.spacingHorizontalXS,
        maxWidth: "100%",
        minWidth: 0,
        boxSizing: "border-box",
        // Grow vertically for multiline labels instead of clipping them.
        minHeight: BUTTON_HEIGHTS[size] ?? BUTTON_HEIGHTS.medium,
        height: "auto",
        padding: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalM}`,
        borderRadius: tokens.borderRadiusMedium,
        border: palette.border
          ? `1px solid ${palette.border}`
          : "1px solid transparent",
        backgroundColor: palette.background,
        color: palette.foreground,
        fontSize: BUTTON_FONT_SIZES[size] ?? BUTTON_FONT_SIZES.medium,
        fontFamily: "inherit",
        fontWeight: tokens.fontWeightMedium,
        lineHeight: tokens.lineHeightBase200,
        textDecoration: "none",
        cursor: "pointer",
        whiteSpace: "normal",
        textAlign: "center" as const,
        "&:hover": {
          backgroundColor: palette.hover,
          textDecoration: "none",
        },
        "&:active": {
          backgroundColor: palette.pressed,
        },
        "&:focus-visible": {
          outline: `2px solid ${tokens.colorStrokeFocus2}`,
          outlineOffset: "2px",
        },
      });
    };

    const hostActionButtonStyle = (
      size: CallToActionSize,
    ): React.CSSProperties => ({
      // Lift the Fluent fixed-height button so long labels wrap to multiple
      // lines; the button grows vertically instead of clipping.
      height: "auto",
      minHeight: BUTTON_HEIGHTS[size] ?? BUTTON_HEIGHTS.medium,
      paddingTop:
        HOST_BUTTON_WRAP_PADDING[size] ?? HOST_BUTTON_WRAP_PADDING.medium,
      paddingBottom:
        HOST_BUTTON_WRAP_PADDING[size] ?? HOST_BUTTON_WRAP_PADDING.medium,
      whiteSpace: "normal",
      lineHeight: tokens.lineHeightBase200,
      maxWidth: "100%",
      minWidth: 0,
    });

    const editorForm = css({
      display: "flex",
      flexDirection: "column",
      gap: tokens.spacingVerticalS,
      width: "100%",
      padding: tokens.spacingHorizontalM,
      marginTop: tokens.spacingVerticalS,
      borderRadius: tokens.borderRadiusMedium,
      backgroundColor: tokens.colorNeutralBackground3,
      border: `1px solid ${tokens.colorNeutralStroke2}`,
      boxSizing: "border-box",
    });

    const editorActions = css({
      display: "flex",
      justifyContent: "flex-end",
      gap: tokens.spacingHorizontalS,
    });

    const editorHint = css({
      fontSize: tokens.fontSizeBase200,
      color: tokens.colorNeutralForeground3,
    });

    const editorPreview = css({
      display: "flex",
      flexDirection: "column",
      gap: tokens.spacingVerticalXS,
      width: "100%",
      minWidth: 0,
    });

    const editorPreviewLabel = css({
      fontSize: tokens.fontSizeBase200,
      fontWeight: tokens.fontWeightSemibold,
      color: tokens.colorNeutralForeground2,
    });

    const editorPreviewSurface = css({
      display: "flex",
      alignItems: "center",
      gap: tokens.spacingHorizontalXS,
      padding: tokens.spacingVerticalS,
      borderRadius: tokens.borderRadiusMedium,
      backgroundColor: tokens.colorNeutralBackground1,
      border: `1px dashed ${tokens.colorNeutralStroke1}`,
      // Visual mock only: the container is additionally inert + aria-hidden
      // and the editor blocks click/keyboard activation in capture phase.
      pointerEvents: "none",
      boxSizing: "border-box",
      maxWidth: "100%",
      minWidth: 0,
      overflow: "hidden",
    });

    const editorHeader = css({
      display: "flex",
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: tokens.spacingHorizontalS,
      width: "100%",
      maxWidth: "100%",
      marginBottom: tokens.spacingVerticalS,
      flexWrap: "wrap",
    });

    const editorHeaderTitle = css({
      fontSize: tokens.fontSizeBase400,
      fontWeight: tokens.fontWeightSemibold,
      color: tokens.colorNeutralForeground1,
      minWidth: 0,
      overflowWrap: "anywhere",
    });

    const addButton = css({
      // Anchor to the start edge so the button stays left-aligned even in
      // the narrow (column-stretch) layout; RTL-aware logical property.
      alignSelf: "flex-start",
      marginInlineStart: 0,
      maxWidth: "100%",
      minWidth: 0,
      // Long localized labels wrap instead of forcing horizontal overflow.
      height: "auto",
      minHeight: "32px",
      whiteSpace: "normal",
      textAlign: "start",
    });

    const editorList = css({
      display: "flex",
      flexDirection: "column",
      gap: tokens.spacingVerticalXS,
      marginTop: tokens.spacingVerticalM,
      marginBottom: tokens.spacingVerticalM,
      width: "100%",
    });

    const editorCard = css({
      padding: tokens.spacingHorizontalXS,
    });

    const editorRowBase = () => ({
      display: "flex" as const,
      alignItems: "center" as const,
      gap: tokens.spacingHorizontalXS,
      maxWidth: "100%",
    });

    const editorRow = css(editorRowBase());

    const editorRowDragging = css({
      ...editorRowBase(),
      opacity: 0.6,
      borderRadius: tokens.borderRadiusMedium,
      backgroundColor: tokens.colorNeutralBackground2,
    });

    const editorLabel = css({
      flex: 1,
      minWidth: 0,
      overflow: "hidden",
      textOverflow: "ellipsis",
      whiteSpace: "nowrap",
      fontSize: tokens.fontSizeBase200,
      color: tokens.colorNeutralForeground2,
    });

    const icon = css({
      fontSize: tokens.fontSizeBase400,
      width: tokens.fontSizeBase400,
      height: tokens.fontSizeBase400,
      marginRight: tokens.spacingHorizontalXS,
      flexShrink: 0,
    });

    const inertAction = css({
      display: "inline-flex",
      alignItems: "center",
      gap: tokens.spacingHorizontalXS,
      maxWidth: "100%",
      minWidth: 0,
      cursor: "default",
      whiteSpace: "normal",
      textAlign: "center" as const,
    });

    return {
      group,
      action,
      buttonAnchor,
      hostActionButtonStyle,
      inertAction,
      editorForm,
      editorActions,
      editorList,
      editorCard,
      editorRow,
      editorRowDragging,
      editorLabel,
      editorHint,
      editorPreview,
      editorPreviewLabel,
      editorPreviewSurface,
      addButton,
      editorHeader,
      editorHeaderTitle,
      icon,
    };
  }, [alignment]);
