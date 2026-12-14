import * as React from "react";

import { TypographyControl } from "../TypographyControl";

export const renderDetailsListContent = (
  content: React.ReactNode,
  className?: string,
): React.ReactNode => {
  if (typeof content === "string" || typeof content === "number") {
    return (
      <TypographyControl className={className}>{content}</TypographyControl>
    );
  }
  return content;
};
