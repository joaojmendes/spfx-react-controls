 
import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";
import { IAppGlobalState } from "../../model/IAppGlobalState";

export const useGridViewStyles = (globalSState: IAppGlobalState): {
  gridStyles: string;
  containerStyles: string;
  errorStyles: string;
  loadingStyles: string;
  searchIndicatorStyles: string;
  toolbarDividerStyles: string;
  emptyContainer: string;
  emptyIcon: string;
  emptyText: string;
} => {
  const { containerHeight } = globalSState;
  
  const maxHeight = containerHeight ? containerHeight  : 700;
  
  const gridStyles = css({
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
    gap: tokens.spacingVerticalL,
    padding: tokens.spacingVerticalM,
   
  
  });

  const containerStyles = css({
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
    gap: tokens.spacingVerticalL,
    padding: tokens.spacingVerticalM,
    maxHeight: maxHeight,
    overflowY: "auto",
 
    height: '100%',

    scrollbarColor: `${tokens.colorBrandForeground1}  transparent `,
    scrollbarWidth: "thin",
    "&::-webkit-scrollbar-track": {
      borderRadius: "10px",
      borderWidth: "1px",
  
    },
    "::-webkit-scrollbar-thumb": {
      borderRadius: "10px",
      borderWidth: "1px",
    },
    "::-webkit-scrollbar": {
      height: "7px",
      width: "7px",
    },
  });

  const errorStyles = css({
    color: tokens.colorPaletteRedForeground1,
    textAlign: "center",
    padding: "20px",
    gridColumn: "1 / -1", // Span all columns
  });

  const loadingStyles = css({
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
    gridColumn: "1 / -1", // Span all columns
  });

  const searchIndicatorStyles = css({
    padding: `${tokens.spacingVerticalS} ${tokens.spacingVerticalM}`,
    backgroundColor: tokens.colorNeutralBackground2,
    borderRadius: tokens.borderRadiusSmall,
    margin: `0 ${tokens.spacingVerticalM} ${tokens.spacingVerticalS} ${tokens.spacingVerticalM}`,
    fontSize: tokens.fontSizeBase300,
    color: tokens.colorNeutralForeground1,
  });

  const toolbarDividerStyles = css({
    width: "5px",
    flexGrow: 0,
    paddingTop: 5,
    paddingBottom: 5,
  });

  const emptyContainer = css({
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "400px",
    textAlign: "center",
    padding: "40px 20px",
     gridColumn: "1 / -1",
  });
  const emptyIcon = css({
   
    color: tokens.colorBrandBackground,
    marginBottom: "16px",
  });
  const emptyText = css({
   
  });

  return {
    gridStyles,
    containerStyles,
    errorStyles,
    loadingStyles,
    searchIndicatorStyles,
    toolbarDividerStyles,
    emptyContainer,
    emptyIcon,
    emptyText,
  } as const;
};
