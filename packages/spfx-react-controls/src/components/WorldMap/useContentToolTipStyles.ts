import { tokens } from "@fluentui/react-components";
import { css } from "@emotion/css";
import { useMemo } from "react";

/**
 * Hook providing styles and tokens for tooltip content layout.
 * Migrated from @fluentui/react (v8) to v9 tokens + @emotion/css.
 */
const useContentTooltipStyles = (
  _theme?: unknown
): {
  defaultMapStyles: React.CSSProperties;
  flagClass: string;
} => {
  const defaultMapStyles: React.CSSProperties = useMemo(
    () => ({
      width: "100%",
      height: "600px",
      fontFamily: tokens.fontFamilyBase,
    }),
    []
  );

  const flagClass = useMemo(
    () =>
      css({
        width: "32px",
        height: "20px",
        border: `1px solid ${tokens.colorNeutralBackground1}`,
        borderRadius: tokens.borderRadiusSmall,
        boxShadow: tokens.shadow4,
        transition: "transform 0.1s ease",
      }),
    []
  );

  return {
    defaultMapStyles,
    flagClass,
  };
};

export default useContentTooltipStyles;
