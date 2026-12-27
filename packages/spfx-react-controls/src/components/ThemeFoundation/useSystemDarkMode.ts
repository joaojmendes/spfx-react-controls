import * as React from "react";

/**
 * Tracks the OS `prefers-color-scheme: dark` for appearance "system"
 * (doc §14.4). Subscribes once and unsubscribes on unmount; returns false
 * (the accessible light default) when matchMedia is unavailable or the OS
 * preference is unknown, so behavior stays predictable in every host.
 */
export const useSystemDarkMode = (): boolean => {
  const [prefersDark, setPrefersDark] = React.useState<boolean>(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  React.useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return undefined;
    }
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (event: MediaQueryListEvent): void => setPrefersDark(event.matches);
    setPrefersDark(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return prefersDark;
};