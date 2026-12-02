import * as React from "react";

const STYLESHEET_ATTRIBUTE = "data-spteck-gantt-chart-stylesheet";

const hasStylesheet = (href: string): boolean => {
  const links = document.querySelectorAll<HTMLLinkElement>(
    'link[rel="stylesheet"]',
  );

  return Array.from(links).some(
    (link) => link.href === href || link.getAttribute("href") === href,
  );
};

const appendStylesheet = (href: string, kind: string): void => {
  if (hasStylesheet(href)) {
    return;
  }

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  link.setAttribute(STYLESHEET_ATTRIBUTE, kind);
  document.head.appendChild(link);
};

export const useGanttChartStylesheets = (
  enabled: boolean,
  styleSheetHref?: string,
  iconFontHref?: string,
): void => {
  React.useEffect(() => {
    if (!enabled || typeof document === "undefined") {
      return;
    }

    if (styleSheetHref) {
      appendStylesheet(styleSheetHref, "core");
    }

    if (iconFontHref) {
      appendStylesheet(iconFontHref, "icons");
    }
  }, [enabled, iconFontHref, styleSheetHref]);
};
