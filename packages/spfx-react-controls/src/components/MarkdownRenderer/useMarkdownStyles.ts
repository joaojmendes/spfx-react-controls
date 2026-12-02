import { css } from "@emotion/css";
import { tokens } from "@fluentui/react-components";

export const useMarkdownStyles = () => ({
  markdown: css({
    fontFamily: tokens.fontFamilyBase,
    fontSize: tokens.fontSizeBase300,
    lineHeight: tokens.lineHeightBase300,
    color: tokens.colorNeutralForeground1,
    "& p": {
      marginTop: "0",
      marginBottom: tokens.spacingVerticalM,
    },
    "& h1, & h2, & h3, & h4, & h5, & h6": {
      marginTop: tokens.spacingVerticalL,
      marginBottom: tokens.spacingVerticalM,
      fontWeight: tokens.fontWeightSemibold,
    },
    "& h1": {
      fontSize: tokens.fontSizeBase500,
    },
    "& h2": {
      fontSize: tokens.fontSizeBase400,
    },
    "& h3": {
      fontSize: tokens.fontSizeBase300,
    },
    "& ul, & ol": {
      marginTop: "0",
      marginBottom: tokens.spacingVerticalM,
      paddingLeft: tokens.spacingHorizontalXXL,
    },
    "& li": {
      marginBottom: tokens.spacingVerticalXS,
    },
    "& code": {
      fontFamily: tokens.fontFamilyMonospace,
      fontSize: tokens.fontSizeBase200,
      backgroundColor: tokens.colorNeutralBackground3,
      padding: "2px 4px",
      borderRadius: tokens.borderRadiusSmall,
    },
    "& pre": {
      backgroundColor: tokens.colorNeutralBackground3,
      padding: tokens.spacingVerticalM,
      borderRadius: tokens.borderRadiusMedium,
      overflowX: "auto",
      marginBottom: tokens.spacingVerticalM,
    },
    "& pre code": {
      backgroundColor: "transparent",
      padding: "0",
    },
    "& table": {
      borderCollapse: "collapse",
      width: "100%",
      marginBottom: tokens.spacingVerticalM,
      border: `1px solid ${tokens.colorNeutralStroke1}`,
    },
    "& thead": {
      backgroundColor: tokens.colorNeutralBackground3,
    },
    "& th": {
      padding: tokens.spacingVerticalS + " " + tokens.spacingHorizontalM,
      textAlign: "left",
      fontWeight: tokens.fontWeightSemibold,
      borderBottom: `2px solid ${tokens.colorNeutralStroke1}`,
      borderRight: `1px solid ${tokens.colorNeutralStroke2}`,
    },
    "& td": {
      padding: tokens.spacingVerticalS + " " + tokens.spacingHorizontalM,
      borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
      borderRight: `1px solid ${tokens.colorNeutralStroke2}`,
    },
    "& tr:last-child td": {
      borderBottom: "none",
    },
    "& th:last-child, & td:last-child": {
      borderRight: "none",
    },
    "& blockquote": {
      borderLeft: `4px solid ${tokens.colorBrandStroke1}`,
      paddingLeft: tokens.spacingHorizontalM,
      marginLeft: "0",
      marginBottom: tokens.spacingVerticalM,
      color: tokens.colorNeutralForeground2,
    },
    "& a": {
      color: tokens.colorBrandForeground1,
      textDecoration: "none",
      ":hover": {
        textDecoration: "underline",
      },
    },
    "& hr": {
      border: "none",
      borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
      marginTop: tokens.spacingVerticalL,
      marginBottom: tokens.spacingVerticalL,
    },
  }),
});
