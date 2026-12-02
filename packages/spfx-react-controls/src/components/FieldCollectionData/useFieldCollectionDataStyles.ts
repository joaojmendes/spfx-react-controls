import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

const SEARCH_MAX_WIDTH = 360;

// Every row control shares the Fluent medium control height, so top alignment
// keeps the controls centered in each row and on one line when a validation
// message grows a cell. Fluent's cells set padding and alignment with atomic
// classes of equal specificity, so `&&` is required for these values to win.
const bodyCell = {
  "&&": {
    verticalAlign: "top",
    paddingTop: tokens.spacingVerticalS,
    paddingBottom: tokens.spacingVerticalS,
  },
} as const;

export interface IFieldCollectionDataStyles {
  root: string;
  summary: string;
  editor: string;
  toolbar: string;
  search: string;
  tableViewport: string;
  table: string;
  fieldCell: string;
  actionCell: string;
  dragHandle: string;
  draggingRow: string;
  emptyState: string;
  validationSummary: string;
  footer: string;
  fieldError: string;
}

export function useFieldCollectionDataStyles(): IFieldCollectionDataStyles {
  return {
    root: css({
      minWidth: 0,
      width: "100%",
    }),
    summary: css({
      boxSizing: "border-box",
      border: `1px solid ${tokens.colorNeutralStroke2}`,
      borderRadius: tokens.borderRadiusLarge,
      backgroundColor: tokens.colorNeutralBackground1,
      padding: tokens.spacingHorizontalM,
      minWidth: 0,
      width: "100%",
    }),
    editor: css({
      minWidth: 0,
      width: "100%",
    }),
    toolbar: css({
      width: "100%",
      minWidth: 0,
    }),
    search: css({
      width: `min(100%, ${SEARCH_MAX_WIDTH}px)`,
    }),
    tableViewport: css({
      width: "100%",
      minWidth: 0,
      overflowX: "auto",
      border: `1px solid ${tokens.colorNeutralStroke2}`,
      borderRadius: tokens.borderRadiusLarge,
      backgroundColor: tokens.colorNeutralBackground1,
    }),
    table: css({
      width: "100%",
      // Fluent's Table sets `table-layout: fixed`, which squeezes the field
      // columns until the inputs overlap.
      "&&": {
        tableLayout: "auto",
      },
    }),
    fieldCell: css({
      ...bodyCell,
      minWidth: 0,
    }),
    actionCell: css(bodyCell),
    dragHandle: css({
      "&&": {
        cursor: "grab",
        touchAction: "none",
      },
      "&&:active": {
        cursor: "grabbing",
      },
    }),
    draggingRow: css({
      position: "relative",
      zIndex: 1,
      backgroundColor: tokens.colorNeutralBackground1,
      boxShadow: tokens.shadow8,
    }),
    emptyState: css({
      border: `1px dashed ${tokens.colorNeutralStroke2}`,
      borderRadius: tokens.borderRadiusLarge,
      backgroundColor: tokens.colorNeutralBackground2,
      color: tokens.colorNeutralForeground2,
      minWidth: 0,
      width: "100%",
      boxSizing: "border-box",
    }),
    validationSummary: css({
      border: `1px solid ${tokens.colorPaletteRedBorder1}`,
      borderRadius: tokens.borderRadiusMedium,
      backgroundColor: tokens.colorPaletteRedBackground1,
      color: tokens.colorPaletteRedForeground1,
    }),
    footer: css({
      width: "100%",
      borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
      backgroundColor: tokens.colorNeutralBackground1,
      position: "sticky",
      bottom: 0,
      zIndex: 1,
    }),
    fieldError: css({
      color: tokens.colorPaletteRedForeground1,
    }),
  };
}
