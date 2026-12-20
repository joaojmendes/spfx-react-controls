import * as React from 'react';
import {
  computeDraggedFreeLayout,
  computeKeyboardResizedFreeLayout,
  computePointerResizedFreeLayout,
  isSameFreeLayout,
  normalizeFreeLayout,
  IMAGE_TEXT_OVERLAY_FREE_KEYBOARD_PAGE_STEP,
  IMAGE_TEXT_OVERLAY_FREE_KEYBOARD_STEP,
} from './ImageTextOverlayFreeLayout';
import type { ImageTextOverlayFreeResizeSide } from './ImageTextOverlayFreeLayout';
import type { IImageTextOverlayFreeLayout } from './IImageTextOverlayFreeLayout';

/** Interaction kinds exposed by the drag and resize handles. */
export type ImageTextOverlayFreeInteraction =
  | 'drag'
  | 'resize-left'
  | 'resize-right';

export interface IUseImageTextOverlayFreeLayoutOptions {
  /** Controlled layout owned by the consumer (undefined while uncontrolled). */
  freeLayout: IImageTextOverlayFreeLayout | undefined;
  /** Initial layout for uncontrolled usage. */
  defaultFreeLayout: IImageTextOverlayFreeLayout | undefined;
  /** Called exactly once when a pointer/keyboard interaction completes. */
  onFreeLayoutChange:
    | ((layout: IImageTextOverlayFreeLayout) => void)
    | undefined;
  /** When false, all interaction handling is disabled. */
  enabled: boolean;
}

export interface IUseImageTextOverlayFreeLayoutResult {
  /** Layout to render — committed while idle, transient during interactions. */
  layout: IImageTextOverlayFreeLayout;
  /** True while a drag or resize interaction is in progress. */
  isInteracting: boolean;
  /** True after an interaction ended with a changed layout. */
  justCommitted: boolean;
  /**
   * Callback ref for the content block element (measured for interaction
   * geometry). Re-attaches the measurement observer whenever the block
   * element changes — e.g. when the control switches between preset and
   * free mode after mount.
   */
  contentRef: (element: HTMLDivElement | null) => void;
  /** Pointer-down handler factory for the handles. */
  onHandlePointerDown: (
    mode: ImageTextOverlayFreeInteraction,
  ) => (event: React.PointerEvent<HTMLElement>) => void;
  /** Keyboard handler factory for the handles (arrows, pages, Enter, Escape). */
  onHandleKeyDown: (
    mode: ImageTextOverlayFreeInteraction,
  ) => (event: React.KeyboardEvent<HTMLElement>) => void;
  /** Blur handler: commits the session when focus leaves the owning handle. */
  onHandleBlur: (event: React.FocusEvent<HTMLElement>) => void;
  /**
   * Observed content block size in pixels — used to render the y translation
   * (frame height minus content height is the vertical travel). Null until
   * the first measurement.
   */
  contentSize: { width: number; height: number } | null;
}

interface Geometry {
  /** Content left offset inside the frame, in pixels. */
  startLeft: number;
  /** Content top offset inside the frame, in pixels. */
  startTop: number;
  /** Content block width in pixels. */
  contentWidth: number;
  frameWidth: number;
  frameHeight: number;
  contentHeight: number;
}

interface PointerSession {
  kind: 'pointer';
  mode: ImageTextOverlayFreeInteraction;
  pointerId: number;
  /** Layout captured when the interaction started (restored on cancel). */
  startLayout: IImageTextOverlayFreeLayout;
  geometry: Geometry;
  startX: number;
  startY: number;
  /** Handle that owns the pointer capture. */
  handle: HTMLElement;
  teardown: (() => void) | null;
}

interface KeyboardSession {
  kind: 'keyboard';
  /** Handle that owns the session — only it reacts to keys. */
  mode: ImageTextOverlayFreeInteraction;
  /** Layout captured when the keyboard interaction started. */
  startLayout: IImageTextOverlayFreeLayout;
  /** Keyboard sessions carry no window listeners. */
  teardown: null;
}

type Session = PointerSession | KeyboardSession;

const round = (value: number): number => Math.round(value * 1e4) / 1e4;

const roundLayout = (value: IImageTextOverlayFreeLayout): IImageTextOverlayFreeLayout => ({
  x: round(value.x),
  y: round(value.y),
  width: round(value.width),
});

const resizeSide = (
  mode: ImageTextOverlayFreeInteraction,
): ImageTextOverlayFreeResizeSide | null =>
  mode === 'resize-left' ? 'left' : mode === 'resize-right' ? 'right' : null;

/**
 * Drives the ImageTextOverlay free-positioning interaction:
 *
 * - **Dragging** and **both-side width resizing** run on Pointer Events with
 *   explicit pointer capture on the handle (plus `lostpointercapture`
 *   handling), so mouse, touch and pen share one robust path and the gesture
 *   survives the pointer leaving the handle or the window edge. The handles
 *   set `touch-action: none` so the browser never turns the gesture into a
 *   scroll.
 * - **Keyboard**: each handle is focusable. Arrow keys / Page keys nudge the
 *   layout immediately in normalized units (they open the keyboard
 *   interaction), Enter commits, Escape reverts to the layout captured when
 *   the interaction started, and moving focus away commits like a natural
 *   confirmation.
 * - The layout is **transient while the interaction runs** and committed
 *   through `onFreeLayoutChange` exactly once when it completes with a
 *   changed layout; Escape, `pointercancel` and `lostpointercapture` without
 *   movement restore the pre-interaction layout without ever firing the
 *   callback.
 * - Geometry is captured at interaction start from the real content and
 *   frame boxes, so positions stay relative to the image frame — never the
 *   browser viewport. Pointer resizing works in pixel space and keyboard
 *   resizing purely in normalized space, so the two paths never mix units.
 *
 * The TipTap editor is never touched, so layout changes can neither remount
 * the editor nor trigger the rich-text `onChange` callback.
 */
export const useImageTextOverlayFreeLayout = (
  options: IUseImageTextOverlayFreeLayoutOptions,
): IUseImageTextOverlayFreeLayoutResult => {
  const { freeLayout, defaultFreeLayout, onFreeLayoutChange, enabled } = options;

  const normalizedDefault = React.useMemo<IImageTextOverlayFreeLayout>(
    () => normalizeFreeLayout(defaultFreeLayout ?? null, { x: 0, y: 0, width: 1 }),
    [defaultFreeLayout],
  );

  // Controlled mode tracks the last controlled value so restoring a preset
  // never jumps the free overlay to a default. Whenever free mode is
  // re-enabled WITHOUT a controlled value (freeLayout removed while
  // defaultFreeLayout stays — including after a controlled → preset →
  // uncontrolled round trip), the stale controlled value is cleared so a
  // stale value can never override the active uncontrolled state.
  const controlledRef = React.useRef<IImageTextOverlayFreeLayout | null>(null);
  const wasControlledRef = React.useRef<boolean>(freeLayout !== undefined);
  if (freeLayout !== undefined) {
    const normalized = normalizeFreeLayout(freeLayout, normalizedDefault);
    if (!controlledRef.current || !isSameFreeLayout(controlledRef.current, normalized))
      controlledRef.current = normalized;
    wasControlledRef.current = true;
  } else if (wasControlledRef.current && defaultFreeLayout !== undefined) {
    controlledRef.current = null;
    wasControlledRef.current = false;
  }

  const [transient, setTransient] = React.useState<IImageTextOverlayFreeLayout | null>(null);
  const [uncontrolled, setUncontrolled] =
    React.useState<IImageTextOverlayFreeLayout>(normalizedDefault);
  const [isInteracting, setInteracting] = React.useState(false);
  const [justCommitted, setJustCommitted] = React.useState(false);
  const [contentSize, setContentSize] = React.useState<{
    width: number;
    height: number;
  } | null>(null);

  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const contentElementRef = React.useRef<HTMLDivElement | null>(null);
  const sessionRef = React.useRef<Session | null>(null);
  const transientRef = React.useRef<IImageTextOverlayFreeLayout | null>(null);
  const onFreeLayoutChangeRef = React.useRef(onFreeLayoutChange);

  const committedLayout = controlledRef.current ?? uncontrolled;
  const layout = transient ?? committedLayout;
  const layoutRef = React.useRef(layout);
  layoutRef.current = layout;

  React.useEffect(() => {
    onFreeLayoutChangeRef.current = onFreeLayoutChange;
  }, [onFreeLayoutChange]);

  // Observes the content block on both axes so the render can map the
  // normalized y travel onto the frame. Pure observation: no layout value is
  // derived from the container size, so resizes never mutate the persisted
  // configuration, and the TipTap editor is never touched. The effect
  // re-attaches whenever the block element changes (e.g. preset ⇄ free mode
  // after mount).
  const [contentElement, setContentElement] =
    React.useState<HTMLDivElement | null>(null);
  React.useEffect(() => {
    contentRef.current = contentElement;
    contentElementRef.current = contentElement;
  }, [contentElement]);
  React.useEffect(() => {
    const element = contentElement;
    if (!element) return undefined;
    const measure = (): void => {
      const rect = element.getBoundingClientRect();
      setContentSize((previous) =>
        previous &&
        Math.abs(previous.width - rect.width) < 0.5 &&
        Math.abs(previous.height - rect.height) < 0.5
          ? previous
          : { width: rect.width, height: rect.height },
      );
    };
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [contentElement]);

  /** Measures the real frame/content geometry for interaction constraints. */
  const measureGeometry = React.useCallback((): Geometry | null => {
    const content = contentRef.current;
    if (!content) return null;
    const frame = content.closest('[data-image-text-overlay-frame]');
    if (!(frame instanceof HTMLElement)) return null;
    const frameRect = frame.getBoundingClientRect();
    const contentRect = content.getBoundingClientRect();
    return {
      startLeft: contentRect.left - frameRect.left,
      startTop: contentRect.top - frameRect.top,
      contentWidth: contentRect.width,
      frameWidth: frameRect.width,
      frameHeight: frameRect.height,
      contentHeight: contentRect.height,
    };
  }, []);

  /**
   * Available travel per axis as proportions of the frame, from the REAL
   * frame/content geometry:
   * `[1 − width, travelY / frameHeight]`. A zero-travel axis yields 0, so
   * the keyboard drag path cannot move it — measured, never assumed.
   */
  const measureKeyboardTravel = React.useCallback(
    (layout: IImageTextOverlayFreeLayout): [number, number] | null => {
      const geometry = measureGeometry();
      if (!geometry || geometry.frameWidth <= 0 || geometry.frameHeight <= 0)
        return null;
      return [
        Math.max(0, 1 - layout.width),
        Math.max(0, geometry.frameHeight - geometry.contentHeight) /
          geometry.frameHeight,
      ];
    },
    [measureGeometry],
  );

  const applyTransient = React.useCallback(
    (next: IImageTextOverlayFreeLayout): void => {
      const rounded = roundLayout(next);
      if (transientRef.current && isSameFreeLayout(transientRef.current, rounded))
        return;
      transientRef.current = rounded;
      setTransient(rounded);
    },
    [],
  );

  /**
   * Ends the active session. `commit` persists it; anything else (Escape,
   * pointercancel, a lost capture without movement) restores the
   * pre-interaction layout. A completion with no net movement never emits a
   * layout change, canceled or not.
   */
  const finishSession = React.useCallback((commit: boolean): void => {
    const session = sessionRef.current;
    if (!session) return;
    sessionRef.current = null;
    session.teardown?.();
    const finished = roundLayout(transientRef.current ?? session.startLayout);
    const moved = !isSameFreeLayout(session.startLayout, finished);
    transientRef.current = null;
    setTransient(null);
    setInteracting(false);
    if (!commit || !moved) {
      // Canceled, inert, or no-op: restore without firing the callback.
      setUncontrolled(session.startLayout);
      return;
    }
    setUncontrolled(finished);
    setJustCommitted(true);
    onFreeLayoutChangeRef.current?.({ ...finished });
  }, []);

  const onHandlePointerDown = React.useCallback(
    (mode: ImageTextOverlayFreeInteraction) =>
      (event: React.PointerEvent<HTMLElement>): void => {
        if (!enabled || sessionRef.current) return;
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        const geometry = measureGeometry();
        if (!geometry) return;
        const handle = event.currentTarget;
        // Keep the text selection, editor focus and native scrolling intact.
        event.preventDefault();
        handle.focus?.({ preventScroll: true });
        // Pointer capture keeps the gesture on the handle even when the
        // pointer leaves it or the handle re-renders mid-gesture.
        try {
          handle.setPointerCapture?.(event.pointerId);
        } catch {
          // Capture is best-effort; window listeners below cover the rest.
        }

        const session: PointerSession = {
          kind: 'pointer',
          mode,
          pointerId: event.pointerId,
          startLayout: layoutRef.current,
          geometry,
          startX: event.clientX,
          startY: event.clientY,
          handle,
          teardown: null,
        };

        const handleMove = (pointerEvent: PointerEvent): void => {
          if (pointerEvent.pointerId !== session.pointerId) return;
          if (sessionRef.current !== session) return;
          const dx = pointerEvent.clientX - session.startX;
          const dy = pointerEvent.clientY - session.startY;
          const side = resizeSide(mode);
          const next =
            side === null
              ? computeDraggedFreeLayout(
                  {
                    layout: session.startLayout,
                    startLeft: session.geometry.startLeft,
                    startTop: session.geometry.startTop,
                    dimensions: {
                      frameWidth: session.geometry.frameWidth,
                      frameHeight: session.geometry.frameHeight,
                      contentWidth: session.geometry.contentWidth,
                      contentHeight: session.geometry.contentHeight,
                    },
                  },
                  { dx, dy },
                )
              : computePointerResizedFreeLayout(
                  {
                    layout: session.startLayout,
                    side,
                    frameWidth: session.geometry.frameWidth,
                  },
                  { dx },
                );
          applyTransient(next);
        };

        const handleUp = (pointerEvent: PointerEvent): void => {
          if (pointerEvent.pointerId !== session.pointerId) return;
          handleMove(pointerEvent);
          if (sessionRef.current === session) finishSession(true);
        };

        const handleCancel = (pointerEvent: PointerEvent): void => {
          if (pointerEvent.pointerId !== session.pointerId) return;
          if (sessionRef.current === session) finishSession(false);
        };

        const handleLostCapture = (pointerCaptureEvent: PointerEvent): void => {
          if (pointerCaptureEvent.pointerId !== session.pointerId) return;
          if (sessionRef.current !== session) return;
          // Lost capture without pointerup/cancel: treat as a cancellation
          // so a canceled interaction never emits a layout change.
          finishSession(false);
        };

        const releaseCapture = (): void => {
          try {
            if (handle.hasPointerCapture?.(session.pointerId))
              handle.releasePointerCapture(session.pointerId);
          } catch {
            // Best-effort; the browser releases capture automatically.
          }
        };

        session.teardown = (): void => {
          window.removeEventListener('pointermove', handleMove);
          window.removeEventListener('pointerup', handleUp);
          window.removeEventListener('pointercancel', handleCancel);
          handle.removeEventListener('lostpointercapture', handleLostCapture);
          releaseCapture();
        };

        sessionRef.current = session;
        transientRef.current = null;
        handle.addEventListener('lostpointercapture', handleLostCapture as EventListener);
        window.addEventListener('pointermove', handleMove);
        window.addEventListener('pointerup', handleUp);
        window.addEventListener('pointercancel', handleCancel);
        setInteracting(true);
      },
    [applyTransient, enabled, finishSession, measureGeometry],
  );

  const onHandleKeyDown = React.useCallback(
    (mode: ImageTextOverlayFreeInteraction) =>
      (event: React.KeyboardEvent<HTMLElement>): void => {
        if (!enabled) return;
        const key = event.key;
        const session = sessionRef.current;
        const ownsPointerSession =
          session !== null && session.kind === 'pointer';

        if (key === 'Escape') {
          if (ownsPointerSession || (session && session.kind === 'keyboard')) {
            event.preventDefault();
            finishSession(false);
          }
          return;
        }

        const isArrow =
          key === 'ArrowLeft' ||
          key === 'ArrowRight' ||
          key === 'ArrowUp' ||
          key === 'ArrowDown';
        const isPage = key === 'PageUp' || key === 'PageDown';
        const isCommit = key === 'Enter' || key === ' ';

        if (isCommit) {
          // Enter toggles the keyboard interaction: first press opens it on
          // the grabbed handle, next press commits it.
          event.preventDefault();
          if (session) finishSession(true);
          else {
            sessionRef.current = {
              kind: 'keyboard',
              mode,
              startLayout: layoutRef.current,
              teardown: null,
            };
            transientRef.current = null;
            setInteracting(true);
          }
          return;
        }

        if (!isArrow && !isPage) return;
        event.preventDefault();

        // Arrow / Page keys work before or during a keyboard session; the
        // first key opens the interaction and captures the start layout.
        if (!sessionRef.current) {
          sessionRef.current = {
            kind: 'keyboard',
            mode,
            startLayout: layoutRef.current,
            teardown: null,
          };
          transientRef.current = null;
          setInteracting(true);
        }

        const active = sessionRef.current;
        if (!active || active.kind !== 'keyboard' || active.mode !== mode)
          return;

        const magnitude = isPage
          ? IMAGE_TEXT_OVERLAY_FREE_KEYBOARD_PAGE_STEP
          : IMAGE_TEXT_OVERLAY_FREE_KEYBOARD_STEP;
        const current = transientRef.current ?? active.startLayout;
        const next =
          resizeSide(mode) !== null
            ? // Resize path: pure normalized arithmetic on the grabbed side.
              computeKeyboardResizedFreeLayout(
                current,
                resizeSide(mode) as ImageTextOverlayFreeResizeSide,
                {
                  dx:
                    (key === 'ArrowRight' || key === 'PageUp' ? magnitude : 0) -
                    (key === 'ArrowLeft' || key === 'PageDown' ? magnitude : 0),
                },
              )
            : // Drag path: steps are exact normalized values, but the travel
              // comes from the REAL frame/content geometry — an axis whose
              // travel is fully consumed simply cannot move and keeps its
              // normalized coordinate. Before the first measurement the
              // legacy unit-interval fallback applies.
              (() => {
                const [travelX, travelY] =
                  measureKeyboardTravel(current) ?? [1, 1];
                const dx =
                  (key === 'ArrowRight' || key === 'PageUp' ? magnitude : 0) -
                  (key === 'ArrowLeft' || key === 'PageDown' ? magnitude : 0);
                const dy =
                  (key === 'ArrowDown' || key === 'PageDown' ? magnitude : 0) -
                  (key === 'ArrowUp' ? magnitude : 0);
                return computeDraggedFreeLayout(
                  {
                    layout: current,
                    startLeft: current.x * travelX,
                    startTop: current.y * travelY,
                    dimensions: {
                      frameWidth: 1,
                      frameHeight: 1,
                      contentWidth: 1 - travelX,
                      contentHeight: 1 - travelY,
                    },
                  },
                  { dx: dx * travelX, dy: dy * travelY },
                );
              })();
        applyTransient(next);
      },
    [applyTransient, enabled, finishSession, measureKeyboardTravel],
  );

  const onHandleBlur = React.useCallback(
    (event: React.FocusEvent<HTMLElement>): void => {
      const session = sessionRef.current;
      // Leaving a focused handle commits like a natural confirmation.
      if (
        session?.kind === 'keyboard' &&
        session.mode ===
          (event.currentTarget as HTMLElement).dataset
            .imageTextOverlayFreeHandle
      ) {
        finishSession(true);
      }
    },
    [finishSession],
  );

  // Safety nets: a window blur commits any in-flight pointer interaction,
  // and sessions are torn down on unmount or when editing is disabled.
  React.useEffect(() => {
    const handleWindowBlur = (): void => {
      if (sessionRef.current?.kind === 'pointer') finishSession(true);
    };
    window.addEventListener('blur', handleWindowBlur);
    return () => window.removeEventListener('blur', handleWindowBlur);
  }, [finishSession]);

  React.useEffect(
    () => () => {
      const session = sessionRef.current;
      sessionRef.current = null;
      session?.teardown?.();
      transientRef.current = null;
    },
    [],
  );

  React.useEffect(() => {
    // Disabling editing (or leaving free mode) CANCELS an unfinished
    // pointer/keyboard interaction: the pre-interaction layout is restored
    // and no callback fires — a half-finished gesture must never commit.
    if (!enabled && sessionRef.current) finishSession(false);
  }, [enabled, finishSession]);

  return {
    layout,
    isInteracting,
    justCommitted,
    contentRef: setContentElement,
    onHandlePointerDown,
    onHandleKeyDown,
    onHandleBlur,
    contentSize,
  };
};
