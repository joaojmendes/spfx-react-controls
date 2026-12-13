/* eslint-disable @typescript-eslint/explicit-function-return-type */
import * as React from "react";
import { ISplitPaneProps } from "./ISplitPaneProps";
import { useSplitPaneStyles } from "./useSplitPaneStyles";
import { Stack as Stack } from "../Stack";
import { useCommonStrings } from "../../hooks/useLocalizationStrings";

/**
 * SplitPane — A resizable split-pane layout component built on top of Fluent UI 9 tokens.
 *
 * Supports horizontal (left | right) and vertical (top | bottom) orientations,
 * min/max constraints, and keyboard accessibility (arrow keys to resize).
 */
export const SplitPane: React.FC<ISplitPaneProps> = (props) => {
  const {
    direction = "horizontal",
    defaultSize = "50%",
    minSize = 100,
    maxSize = Infinity,
    minSecondarySize = 100,
    resizable = true,
    onResize,
    onResizeEnd,
    primaryContent,
    secondaryContent,
    className,
    styles: userStyles,
  } = props;

  const styles = useSplitPaneStyles(props);
  const commonStrings = useCommonStrings();
  const isHorizontal = direction === "horizontal";

  const containerRef = React.useRef<HTMLDivElement>(null);
  const primaryRef = React.useRef<HTMLDivElement>(null);
  const [primarySize, setPrimarySize] = React.useState<number | null>(null);
  const [isResizing, setIsResizing] = React.useState(false);
  const [isHovering, setIsHovering] = React.useState(false);

  // Resolve initial size on mount
  React.useEffect(() => {
    if (primarySize !== null) return;
    if (!containerRef.current) return;

    const containerRect = containerRef.current.getBoundingClientRect();
    const containerDim = isHorizontal
      ? containerRect.width
      : containerRect.height;

    if (typeof defaultSize === "number") {
      setPrimarySize(Math.min(Math.max(defaultSize, minSize), maxSize));
    } else if (typeof defaultSize === "string" && defaultSize.endsWith("%")) {
      const pct = parseFloat(defaultSize) / 100;
      setPrimarySize(Math.min(Math.max(containerDim * pct, minSize), maxSize));
    } else {
      setPrimarySize(containerDim / 2);
    }
  }, [defaultSize, minSize, maxSize, isHorizontal, primarySize]);

  /** Clamp size respecting both min/max and secondary min */
  const clampSize = React.useCallback(
    (size: number): number => {
      if (!containerRef.current) return size;
      const containerRect = containerRef.current.getBoundingClientRect();
      const containerDim = isHorizontal
        ? containerRect.width
        : containerRect.height;
      const resizerDim = props.resizerSize ?? 6;
      const maxFromSecondary = containerDim - resizerDim - minSecondarySize;
      const effectiveMax = Math.min(maxSize, maxFromSecondary);
      return Math.min(Math.max(size, minSize), effectiveMax);
    },
    [isHorizontal, maxSize, minSize, minSecondarySize, props.resizerSize],
  );

  // Mouse resize
  const handleMouseDown = React.useCallback(
    (e: React.MouseEvent) => {
      if (!resizable) return;
      e.preventDefault();
      setIsResizing(true);

      const startPos = isHorizontal ? e.clientX : e.clientY;
      const startSize = primarySize ?? 0;

      const handleMouseMove = (moveEvent: MouseEvent) => {
        const currentPos = isHorizontal ? moveEvent.clientX : moveEvent.clientY;
        const delta = currentPos - startPos;
        const newSize = clampSize(startSize + delta);
        setPrimarySize(newSize);
        onResize?.(newSize);
      };

      const handleMouseUp = () => {
        setIsResizing(false);
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
        if (primaryRef.current) {
          const finalSize = isHorizontal
            ? primaryRef.current.getBoundingClientRect().width
            : primaryRef.current.getBoundingClientRect().height;
          onResizeEnd?.(finalSize);
        }
      };

      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    },
    [resizable, isHorizontal, primarySize, clampSize, onResize, onResizeEnd],
  );

  // Touch resize
  const handleTouchStart = React.useCallback(
    (e: React.TouchEvent) => {
      if (!resizable) return;
      setIsResizing(true);

      const touch = e.touches[0];
      const startPos = isHorizontal ? touch.clientX : touch.clientY;
      const startSize = primarySize ?? 0;

      const handleTouchMove = (moveEvent: TouchEvent) => {
        const currentTouch = moveEvent.touches[0];
        const currentPos = isHorizontal
          ? currentTouch.clientX
          : currentTouch.clientY;
        const delta = currentPos - startPos;
        const newSize = clampSize(startSize + delta);
        setPrimarySize(newSize);
        onResize?.(newSize);
      };

      const handleTouchEnd = () => {
        setIsResizing(false);
        document.removeEventListener("touchmove", handleTouchMove);
        document.removeEventListener("touchend", handleTouchEnd);
        if (primaryRef.current) {
          const finalSize = isHorizontal
            ? primaryRef.current.getBoundingClientRect().width
            : primaryRef.current.getBoundingClientRect().height;
          onResizeEnd?.(finalSize);
        }
      };

      document.addEventListener("touchmove", handleTouchMove, {
        passive: false,
      });
      document.addEventListener("touchend", handleTouchEnd);
    },
    [resizable, isHorizontal, primarySize, clampSize, onResize, onResizeEnd],
  );

  // Keyboard resize (Arrow keys)
  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent) => {
      if (!resizable || primarySize === null) return;

      const step = e.shiftKey ? 50 : 10;
      let delta = 0;

      if (isHorizontal) {
        if (e.key === "ArrowLeft") delta = -step;
        else if (e.key === "ArrowRight") delta = step;
      } else {
        if (e.key === "ArrowUp") delta = -step;
        else if (e.key === "ArrowDown") delta = step;
      }

      if (delta !== 0) {
        e.preventDefault();
        const newSize = clampSize(primarySize + delta);
        setPrimarySize(newSize);
        onResize?.(newSize);
        onResizeEnd?.(newSize);
      }
    },
    [resizable, primarySize, isHorizontal, clampSize, onResize, onResizeEnd],
  );

  // Prevent text selection while resizing
  React.useEffect(() => {
    if (isResizing) {
      document.body.style.userSelect = "none";
      document.body.style.cursor = isHorizontal ? "col-resize" : "row-resize";
    } else {
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
    }
    return () => {
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
    };
  }, [isResizing, isHorizontal]);

  const resizerRef = React.useRef<HTMLDivElement>(null);
  const resizerClass = [
    styles.resizer,
    isHovering || isResizing ? styles.resizerActive : "",
  ]
    .filter(Boolean)
    .join(" ");

  // Attach native event listeners to resizer
  React.useEffect(() => {
    if (!resizable || !resizerRef.current) return;
    const el = resizerRef.current;
    // Wrap React handlers for native events
    const mouseDownHandler = (e: MouseEvent) =>
      handleMouseDown(e as unknown as React.MouseEvent);
    const touchStartHandler = (e: TouchEvent) =>
      handleTouchStart(e as unknown as React.TouchEvent);
    const keyDownHandler = (e: KeyboardEvent) =>
      handleKeyDown(e as unknown as React.KeyboardEvent);
    const mouseEnterHandler = () => setIsHovering(true);
    const mouseLeaveHandler = () => setIsHovering(false);
    // Mouse
    el.addEventListener("mousedown", mouseDownHandler);
    // Touch
    el.addEventListener("touchstart", touchStartHandler);
    // Keyboard
    el.addEventListener("keydown", keyDownHandler);
    // Hover
    el.addEventListener("mouseenter", mouseEnterHandler);
    el.addEventListener("mouseleave", mouseLeaveHandler);
    return () => {
      el.removeEventListener("mousedown", mouseDownHandler);
      el.removeEventListener("touchstart", touchStartHandler);
      el.removeEventListener("keydown", keyDownHandler);
      el.removeEventListener("mouseenter", mouseEnterHandler);
      el.removeEventListener("mouseleave", mouseLeaveHandler);
    };
  }, [resizable, handleMouseDown, handleTouchStart, handleKeyDown]);

  return (
    <Stack
      ref={containerRef}
      className={[styles.root, className].filter(Boolean).join(" ")}
      style={{ height: "100%", width: "100%", ...userStyles }}
      direction={isHorizontal ? "horizontal" : "vertical"}
      overflow="hidden"
    >
      {/* Primary pane */}
      <Stack
        ref={primaryRef}
        className={styles.pane(primarySize ?? undefined)}
        style={{ flex: "0 0 auto" }}
      >
        {primaryContent}
      </Stack>

      {/* Resizer handle */}
      {resizable && (
        <div
          ref={resizerRef}
          className={resizerClass}
          style={{
            flex: "0 0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          role="separator"
          aria-orientation={isHorizontal ? "vertical" : "horizontal"}
          aria-valuenow={Math.round(primarySize ?? minSize)}
          aria-valuemin={minSize}
          aria-valuemax={maxSize !== Infinity ? maxSize : undefined}
          aria-label={commonStrings.resizePane}
          tabIndex={0}
        >
          <Stack
            className={styles.resizerGrip}
            direction={isHorizontal ? "vertical" : "horizontal"}
            alignItems="center"
            justifyContent="center"
          >
            <Stack className={styles.gripDot}>{""}</Stack>
            <Stack className={styles.gripDot}>{""}</Stack>
            <Stack className={styles.gripDot}>{""}</Stack>
          </Stack>
        </div>
      )}

      {/* Secondary pane */}
      <Stack
        className={styles.secondaryPane}
        style={{ flex: 1, minWidth: 0, minHeight: 0 }}
      >
        {secondaryContent}
      </Stack>
    </Stack>
  );
};
