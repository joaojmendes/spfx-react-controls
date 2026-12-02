import {
  Card,
  FluentProvider,
  Theme,
} from "@fluentui/react-components";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";

import ReactDOM from "react-dom";

export interface PopupProps {
  anchorPoint: { left: number; top: number };
  isOpen: boolean;
  onClose: () => void;
  // Elements that should be excluded from triggering the onClose (for example, the input)
  excludeRefs?: React.RefObject<HTMLElement>[];
  children: React.ReactNode;
  theme?: Theme;
  className?: string;
  styles?: React.CSSProperties;
}

export const Popup: React.FC<PopupProps> = ({
  anchorPoint,
  isOpen,
  onClose,
  excludeRefs,
  children,
  theme,
  className,
  styles,
}) => {
  const popupRef = useRef<HTMLDivElement>(null);
  const [adjustedPosition, setAdjustedPosition] = useState<{
    left: number;
    top: number;
  } | null>(null);

  // Adjust position to stay within window boundaries.
  useLayoutEffect(() => {
    if (!isOpen) {
      setAdjustedPosition(null);
      return;
    }
    if (popupRef.current) {
      const rect = popupRef.current.getBoundingClientRect();
      let newLeft = anchorPoint.left;
      let newTop = anchorPoint.top;
      // Adjust horizontally if overflow
      if (newLeft + rect.width > window.innerWidth) {
        newLeft = window.innerWidth - rect.width - 10;
      }
      // Adjust vertically if overflow
      if (newTop + rect.height > window.innerHeight) {
        newTop = window.innerHeight - rect.height - 10;
      }
      setAdjustedPosition({ left: newLeft, top: newTop });
    }
  }, [anchorPoint, isOpen, children]);

  // Memoize the click handler to avoid unnecessary re-creation
  const handleClickOutside = React.useCallback(
    (e: MouseEvent): void => {
      const target = e.target as Node;
      if (popupRef.current && !popupRef.current.contains(target)) {
        if (
          excludeRefs &&
          excludeRefs.some(
            (ref) => ref.current && ref.current.contains(target)
          )
        ) {
          return;
        }
        onClose();
      }
    },
    [onClose, excludeRefs]
  );

  // Global click handler: close if click is outside popup and excludeRefs.
  useEffect(() => {
    if (!isOpen) return;

    // Defer adding the mousedown listener so the current click event
    // (the one that opened the popup) doesn't immediately close it.
    const rafId = requestAnimationFrame(() => {
      document.addEventListener("mousedown", handleClickOutside);
    });

    const handleEscapeKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", handleEscapeKey);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscapeKey);
    };
  }, [isOpen, handleClickOutside, onClose]);

  if (!isOpen) return null;

  const pos = adjustedPosition || anchorPoint;

  return ReactDOM.createPortal(
    theme ? (
      <FluentProvider theme={theme}>
        <Card
          ref={popupRef}
          role="dialog"
          aria-modal="true"
          className={className}
          style={{
            position: "fixed",
            zIndex: 1000,
            top: pos.top,
            left: pos.left,
            ...styles,
          }}
        >
          {children}
        </Card>
      </FluentProvider>
    ) : (
      <Card
        ref={popupRef}
        role="dialog"
        aria-modal="true"
        className={className}
        style={{
          position: "fixed",
          zIndex: 1000,
          top: pos.top,
          left: pos.left,
          ...styles,
        }}
      >
        {children}
      </Card>
    ),
    document.body
  );
};
