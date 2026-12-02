import { css } from '@emotion/css';
import { tokens } from "@fluentui/react-components";

export interface IStackedUsersCardStyles {
  container: string;
  stackLayout: string;
  spreadLayout: string;
  userCardWrapper: string;
  overflowButton: string;
  popover: string;
  popoverUserList: string;
  popoverUserCard: string;
}

export const useStackedUsersStyles = (): IStackedUsersCardStyles => ({
  container: css({
    display: "flex",
    alignItems: "center",
    gap: "4px",
  }),
  
  stackLayout: css({
    "& > *:not(:first-child)": {
      marginLeft: "-8px", // Overlap for stacked effect
    },
  }),
  
  spreadLayout: css({
    display: "flex",
    flexDirection: "row",
    gap: "8px",
    "& > *": {
      marginLeft: "0", // No overlap for spread layout
    },
  }),
  
  userCardWrapper: css({
    position: "relative",
    zIndex: 1,
    transition: "transform 0.2s ease, z-index 0.2s ease",
    
    "&:hover": {
      transform: "scale(1.1)",
      zIndex: 10,
    },
  }),
  
  overflowButton: css({
    backgroundColor: tokens.colorNeutralBackground1,
    border: `2px solid ${tokens.colorNeutralStroke1}`,
    borderRadius: "50%",
    color: tokens.colorNeutralForeground1,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "12px",
    fontWeight: 600,
    minWidth: "32px",
    minHeight: "32px",
    position: "relative",
    zIndex: 1,
    transition: "all 0.2s ease",
    
    "&:hover": {
      backgroundColor: tokens.colorNeutralBackground1Hover,
      /* transform: "scale(1.1)", */
      zIndex: 10,
    },
  }),
  
  popover: css({
    maxWidth: "300px",
    padding: "12px",
  }),
  
  popoverUserList: css({
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  }),
  
  popoverUserCard: css({
    padding: "4px",
    borderRadius: "4px",
    transition: "background-color 0.2s ease",
    
    "&:hover": {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  }),
});
