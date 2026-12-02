import * as React from "react";

export const useDismissOnWindowResize = (
  active: boolean,
  onDismiss: () => void,
): void => {
  React.useEffect(() => {
    if (!active || typeof window === "undefined") {
      return undefined;
    }

    const handleResize = (): void => {
      onDismiss();
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [active, onDismiss]);
};
