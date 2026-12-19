import * as React from 'react';
import {
  computeDraggedFreeLayout,
  computeResizedFreeLayout,
  isSameFreeLayout,
  normalizeFreeLayout,
} from './ImageTextOverlayFreeLayout';
import type { IImageTextOverlayFreeLayout } from './IImageTextOverlayFreeLayout';

/** Keyboard nudge for a single arrow press, as a proportion of the frame. */
const KEYBOARD_STEP = 0.005;
/** Keyboard nudge for PageUp / PageDown, as a proportion of the frame. */
const KEYBOARD_PAGE_STEP = 0.05;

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
  /** Ref for the content block element (measured for interaction geometry). */
  contentRef: React.RefObject<HTMLDivElement>;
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

/**
 * Drives the ImageTextOverlay free-positioning interaction:
 *
 * - **Dragging** and **both-side width resizing** run on Pointer Events, so
 *   mouse, touch and pen share one path (the handles set `touch-action:
 *   none` so the browser never turns the gesture into a scroll).
 * - **Keyboard**: each handle is focusable. Arrow keys / Page keys nudge the
 *   layout immediately (they open the keyboard interaction), Enter commits,
 *   Escape reverts to the layout captured when the interaction started, and
 *   moving focus away commits like a natural confirmation.
 * - The layout is **transient while the interaction runs** and committed
 *   through `onFreeLayoutChange` exactly once when it completes; Escape and
 *   `pointercancel` restore the pre-interaction layout without firing the
 *   callback.
 * - Geometry is captured at interaction start from the real content and
 *   frame boxes, so positions stay relative to the image frame — never the
 *   browser viewport.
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

  // Controlled → uncontrolled transitions keep the last controlled value,
  // so restoring a preset never jumps the free overlay to a default.
  const controlledRef = React.useRef<IImageTextOverlayFreeLayout | null>(null);
  if (freeLayout !== undefined) {
    const normalized = normalizeFreeLayout(freeLayout, normalizedDefault);
    if (!controlledRef.current || !isSameFreeLayout(controlledRef.current, normalized))
      controlledRef.current = normalized;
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
  // configuration, and the TipTap editor is never touched.
  React.useEffect(() => {
    const element = contentRef.current;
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
  }, []);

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

  /** Ends the active session: `commit` persists it, otherwise it is restored. */
  const finishSession = React.useCallback((commit: boolean): void => {
    const session = sessionRef.current;
    if (!session) return;
    sessionRef.current = null;
    session.teardown?.();
    const finished = roundLayout(transientRef.current ?? session.startLayout);
    transientRef.current = null;
    setTransient(null);
    setInteracting(false);
    if (!commit || isSameFreeLayout(session.startLayout, finished)) {
      // Restore the pre-interaction layout without firing the callback.
      setUncontrolled(session.startLayout);
      return;
    }
    setUncontrolled(finished);
    setJustCommitted(true);
    onFreeLayoutChangeRef.current?.({ ...finished });
  }, []);

  /** Maps a travel delta to the next layout through the pure geometry helpers. */
  const computeNext = React.useCallback(
    (
      session: Session,
      geometry: Geometry | null,
      delta: { dx: number; dy: number },
    ): IImageTextOverlayFreeLayout => {
      const start = session.startLayout;
      if (session.kind === 'keyboard') {
        // Keyboard path: each nudge accumulates on the current transient
        // layout (normalized units with full travel on both axes), so
        // repeated presses step incrementally and clamp at the edges.
        const current = transientRef.current ?? start;
        if (session.mode === 'drag') {
          return computeDraggedFreeLayout(
            {
              layout: current,
              startLeft: current.x,
              startTop: current.y,
              dimensions: {
                frameWidth: 1,
                frameHeight: 1,
                contentWidth: 0,
                contentHeight: 0,
              },
            },
            { dx: delta.dx, dy: delta.dy },
          );
        }
        return computeResizedFreeLayout(
          {
            layout: current,
            side: session.mode === 'resize-right' ? 'right' : 'left',
            startLeft: current.x,
            frameWidth: 1,
            startContentWidth: current.width,
          },
          { dx: delta.dx },
        );
      }
      if (session.mode === 'drag') {
        return computeDraggedFreeLayout(
          {
            layout: start,
            startLeft: geometry ? geometry.startLeft : session.startX,
            startTop: geometry ? geometry.startTop : session.startY,
            dimensions: geometry
              ? {
                  frameWidth: geometry.frameWidth,
                  frameHeight: geometry.frameHeight,
                  contentWidth: geometry.contentWidth,
                  contentHeight: geometry.contentHeight,
                }
              : { frameWidth: 1, frameHeight: 1, contentWidth: 0, contentHeight: 0 },
          },
          delta,
        );
      }
      return computeResizedFreeLayout(
        {
          layout: start,
          side: session.mode === 'resize-right' ? 'right' : 'left',
          startLeft: geometry ? geometry.startLeft : 0,
          frameWidth: geometry ? geometry.frameWidth : 1,
          startContentWidth: geometry ? geometry.contentWidth : start.width,
        },
        { dx: delta.dx },
      );
    },
    [],
  );

  const onHandlePointerDown = React.useCallback(
    (mode: ImageTextOverlayFreeInteraction) =>
      (event: React.PointerEvent<HTMLElement>): void => {
        if (!enabled || sessionRef.current) return;
        if (event.pointerType === 'mouse' && event.button !== 0) return;
        const geometry = measureGeometry();
        if (!geometry) return;
        // Keep the text selection, editor focus and native gestures intact.
        event.preventDefault();
        event.currentTarget.focus?.({ preventScroll: true });

        const session: PointerSession = {
          kind: 'pointer',
          mode,
          pointerId: event.pointerId,
          startLayout: layoutRef.current,
          geometry,
          startX: event.clientX,
          startY: event.clientY,
          teardown: null,
        };

        const handleMove = (pointerEvent: PointerEvent): void => {
          if (pointerEvent.pointerId !== session.pointerId) return;
          applyTransient(
            computeNext(session, geometry, {
              dx: pointerEvent.clientX - session.startX,
              dy: pointerEvent.clientY - session.startY,
            }),
          );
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

        session.teardown = (): void => {
          window.removeEventListener('pointermove', handleMove);
          window.removeEventListener('pointerup', handleUp);
          window.removeEventListener('pointercancel', handleCancel);
        };

        sessionRef.current = session;
        transientRef.current = null;
        window.addEventListener('pointermove', handleMove);
        window.addEventListener('pointerup', handleUp);
        window.addEventListener('pointercancel', handleCancel);
        setInteracting(true);
      },
    [applyTransient, computeNext, enabled, finishSession, measureGeometry],
  );

  const onHandleKeyDown = React.useCallback(
    (mode: ImageTextOverlayFreeInteraction) =>
      (event: React.KeyboardEvent<HTMLElement>): void => {
        if (!enabled) return;
        const key = event.key;
        const session = sessionRef.current;
        const ownsSession =
          session !== null && session.kind === 'pointer';

        if (key === 'Escape') {
          if (ownsSession || (session && session.kind === 'keyboard')) {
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

        const magnitude = isPage ? KEYBOARD_PAGE_STEP : KEYBOARD_STEP;
        const delta = {
          dx:
            (key === 'ArrowRight' || key === 'PageUp' ? magnitude : 0) -
            (key === 'ArrowLeft' || key === 'PageDown' ? magnitude : 0),
          dy:
            (key === 'ArrowDown' || key === 'PageDown' ? magnitude : 0) -
            (key === 'ArrowUp' ? magnitude : 0),
        };
        const active = sessionRef.current;
        if (active) applyTransient(computeNext(active, null, delta));
      },
    [applyTransient, computeNext, enabled, finishSession],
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
    if (!enabled && sessionRef.current) finishSession(true);
  }, [enabled, finishSession]);

  return {
    layout,
    isInteracting,
    justCommitted,
    contentRef,
    onHandlePointerDown,
    onHandleKeyDown,
    onHandleBlur,
    contentSize,
  };
};
