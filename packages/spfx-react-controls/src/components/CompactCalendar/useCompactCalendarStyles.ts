import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

export const useCompactCalendarStyles = () => {
  const styles = {
    root: css({
      marginLeft: tokens.spacingHorizontalM,
      marginRight: tokens.spacingHorizontalM,
      marginBottom: tokens.spacingVerticalM,
      marginTop: tokens.spacingVerticalM,
      containerType: "inline-size",
      backgroundColor: tokens.colorNeutralBackground1,
      borderRadius: 8,
      border: `1px solid ${tokens.colorNeutralStroke2}`,
    }),

    header: css({
      borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    }),

    headerBackButton: css({
      fontSize: "clamp(6px, 3.5cqw, 22px)",
    }),

    headerLabel: css({
      textTransform: "capitalize" as const,
    }),

    calendar: css({
      borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
      backgroundColor: tokens.colorNeutralBackground2,
    }),

    weekdaysCorner: css({
      flex: "0 0 32px",
    }),

    weekday: css({
      flex: "1 1 calc(100% / 7)",
      maxWidth: "calc(100% / 7)",
      textAlign: "center",
      textTransform: "capitalize" as const,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "default",
      userSelect: "none",
      paddingBlock: "4px",
      boxSizing: "border-box",
    }),

    weekNumber: css({
      flex: "0 0 28px",
      marginInlineEnd: "4px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "default",
      userSelect: "none",
    }),

    day: css({
      flex: "1 1 calc(100% / 7)",
      maxWidth: "calc(100% / 7)",
      height: "48px",
      minWidth: "0 !important",
      padding: "4px !important",
      fontWeight: 500,
    
      color: `${tokens.colorNeutralForeground1} !important`,
      cursor: "pointer",
      userSelect: "none",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
      zIndex: 0,
      borderRadius: 0,
      "::before": {
        width: "32px",
        height: "32px",
        borderRadius: "100%",
        content: '""',
        position: "absolute",
        top: "7px",
        left: "calc(50% - 16px)",
        zIndex: -1,
        pointerEvents: "none",
      },
      ":focus-visible": {
        zIndex: 1,
        outline: `2px solid ${tokens.colorBrandStroke1}`,
        outlineOffset: "-2px",
        borderRadius: tokens.borderRadiusMedium,
      },
      ":hover::before": {
        backgroundColor: tokens.colorNeutralBackground1Hover,
      },
    }),

    dayHidden: css({
      visibility: "hidden",
      pointerEvents: "none",
    }),

    dayWeekend: css({
      color: `${tokens.colorPaletteRedForeground1} !important`,
    }),

    dayOutside: css({
      color: `${tokens.colorNeutralForeground3} !important`,
    }),

    dayToday: css({
      "::before": {
        backgroundColor: tokens.colorNeutralBackground3,
      },
    }),

    daySelected: css({
      color: `${tokens.colorNeutralForegroundOnBrand} !important`,
      "::before": {
        backgroundColor: tokens.colorBrandBackground,
      },
      ":hover::before": {
        backgroundColor: tokens.colorBrandBackgroundHover,
      },
    }),

    dayIndicators: css({
      position: "absolute",
      bottom: "2px",
      insetInline: 0,
      paddingInlineStart: "2px",
    }),

    dayIndicator: css({
      width: "5px",
      height: "5px",
      borderRadius: "100%",
      marginInlineStart: "-1px",
    }),

    eventsList: css({
      flex: 1,
      minHeight: 0,
      overflowY: "auto",
      scrollbarWidth: "thin",
      scrollbarColor: `${tokens.colorBrandBackground} ${tokens.colorNeutralBackground3}`,
      "&::-webkit-scrollbar": {
        width: "3px",
        height: "3px",
      },
      "&::-webkit-scrollbar-track": {
        background: tokens.colorNeutralBackground3,
        borderRadius: tokens.borderRadiusMedium,
      },
      "&::-webkit-scrollbar-thumb": {
        background: tokens.colorBrandBackground,
        borderRadius: tokens.borderRadiusMedium,
      },
      "&::-webkit-scrollbar-thumb:hover": {
        background: tokens.colorBrandBackgroundHover,
      },
    }),

    eventsHeader: css({
      textTransform: "capitalize" as const,
    }),

    event: css({
      cursor: "pointer",
      borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
      padding: "0 !important",
      borderRadius: 0,
      boxShadow: "none",
      ":last-child": {
        borderBottom: "none",
      },
      ":hover": {
        backgroundColor: tokens.colorNeutralBackground1Hover,
      },
      ":focus-visible": {
        outline: `2px solid ${tokens.colorBrandStroke1}`,
        outlineOffset: "-2px",
        borderRadius: tokens.borderRadiusMedium,
      },
    }),

    eventColor: css({
      width: "4px",
      borderRadius: "2px",
      flexShrink: 0,
      alignSelf: "stretch",
    }),

    eventTimeColor: tokens.colorNeutralForeground3,
    eventsListScrollable: css({
    flex: 1,
    minHeight: 0,
    overflowY: "auto",
    maxHeight: "280px",
    backgroundColor: "transparent",
    scrollbarWidth: "thin",
    scrollbarColor: `${tokens.colorBrandBackground} transparent`,
    "&::-webkit-scrollbar": {
      width: "4px",
      height: "4px",
    },
    "&::-webkit-scrollbar-track": {
      background: "transparent",
      borderRadius: tokens.borderRadiusMedium,
    },
    "&::-webkit-scrollbar-thumb": {
      background: tokens.colorBrandBackground,
      borderRadius: tokens.borderRadiusMedium,
    },
    "&::-webkit-scrollbar-thumb:hover": {
      background: tokens.colorBrandBackgroundHover,
    },
  }),

  };
  
  return { styles };
};
