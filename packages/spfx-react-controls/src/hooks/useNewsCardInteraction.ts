import * as React from "react";

interface IUseNewsCardInteractionOptions {
  linkUrl?: string;
  onClick?: (ev: React.MouseEvent<HTMLDivElement>) => void;
  date?: Date | string;
  headline?: string;
  formatUtcDate: (isoDate: string, format: string) => string;
}

interface IUseNewsCardInteractionResult {
  handleClick: (ev: React.MouseEvent<HTMLDivElement>) => void;
  handleKeyDown: (ev: React.KeyboardEvent<HTMLDivElement>) => void;
  dateText: string | undefined;
  isInteractive: boolean;
  interactiveProps: {
    onClick: ((ev: React.MouseEvent<HTMLDivElement>) => void) | undefined;
    onKeyDown: ((ev: React.KeyboardEvent<HTMLDivElement>) => void) | undefined;
    role: "button" | undefined;
    tabIndex: number | undefined;
    "aria-label": string | undefined;
  };
}

export const useNewsCardInteraction = ({
  linkUrl,
  onClick,
  date,
  headline,
  formatUtcDate,
}: IUseNewsCardInteractionOptions): IUseNewsCardInteractionResult => {
  const handleClick = React.useCallback(
    (ev: React.MouseEvent<HTMLDivElement>) => {
      if (onClick) {
        onClick(ev);
      } else if (linkUrl) {
        ev.preventDefault();
        window.open(linkUrl, "_blank", "noopener,noreferrer");
      }
    },
    [onClick, linkUrl],
  );

  const handleKeyDown = React.useCallback(
    (ev: React.KeyboardEvent<HTMLDivElement>) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        if (onClick) {
          onClick(ev as unknown as React.MouseEvent<HTMLDivElement>);
        } else if (linkUrl) {
          window.open(linkUrl, "_blank", "noopener,noreferrer");
        }
      }
    },
    [onClick, linkUrl],
  );

  const dateText = React.useMemo<string | undefined>(() => {
    if (!date) return undefined;
    const dateObj = date instanceof Date ? date : new Date(date);
    if (isNaN(dateObj.getTime())) {
      return typeof date === "string" ? date : undefined;
    }
    return formatUtcDate(dateObj.toISOString(), "dd MMM yyyy") || undefined;
  }, [date, formatUtcDate]);

  const isInteractive = Boolean(linkUrl || onClick);

  const interactiveProps = React.useMemo(
    () => ({
      onClick: isInteractive ? handleClick : undefined,
      onKeyDown: isInteractive ? handleKeyDown : undefined,
      role: (isInteractive ? "button" : undefined) as "button" | undefined,
      tabIndex: isInteractive ? 0 : undefined,
      "aria-label": isInteractive ? headline : undefined,
    }),
    [isInteractive, handleClick, handleKeyDown, headline],
  );

  return { handleClick, handleKeyDown, dateText, isInteractive, interactiveProps };
};
