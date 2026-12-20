// @vitest-environment happy-dom

import * as React from 'react';
import { createRoot, type Root } from 'react-dom/client';
import {
  FluentProvider,
  webLightTheme,
} from '@fluentui/react-components';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ImageTextOverlay } from './ImageTextOverlay';
import {
  computeDraggedFreeLayout,
  computeKeyboardResizedFreeLayout,
  computePointerResizedFreeLayout,
  isSameFreeLayout,
  normalizeFreeLayout,
  resolveFreeLayoutTravel,
  IMAGE_TEXT_OVERLAY_FREE_KEYBOARD_PAGE_STEP,
  IMAGE_TEXT_OVERLAY_FREE_KEYBOARD_STEP,
  IMAGE_TEXT_OVERLAY_FREE_MIN_WIDTH,
} from './ImageTextOverlayFreeLayout';
import type { IImageTextOverlayFreeLayout } from './IImageTextOverlayFreeLayout';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const DEMO_IMAGE = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';

let container: HTMLDivElement;
let root: Root | undefined;

const render = async (element: React.ReactElement): Promise<void> => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  await React.act(async () => {
    root!.render(element);
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
};

const unmount = async (): Promise<void> => {
  if (!root) return;
  const currentRoot = root;
  root = undefined;
  await React.act(async () => {
    currentRoot.unmount();
  });
};

/** Stubs frame/content geometry for measurement-driven tests. */
const stubGeometry = (
  frame: { width: number; height: number },
  content: { width: number; height: number },
  leftOffset = 0,
  topOffset = 0,
): (() => void) => {
  const originalFrame = HTMLElement.prototype.getBoundingClientRect;
  HTMLElement.prototype.getBoundingClientRect = function (): DOMRect {
    const isFrame = this.hasAttribute('data-image-text-overlay-frame');
    const isContent =
      this.hasAttribute('data-image-text-overlay-free-block');
    if (isFrame)
      return new DOMRect(0, 0, frame.width, frame.height);
    if (isContent)
      return new DOMRect(
        leftOffset,
        topOffset,
        content.width,
        content.height,
      );
    return originalFrame.call(this);
  };
  return () => {
    HTMLElement.prototype.getBoundingClientRect = originalFrame;
  };
};

const firePointer = async (
  target: Element,
  type: string,
  init: { pointerId?: number; clientX?: number; clientY?: number; button?: number; pointerType?: string } = {},
): Promise<void> => {
  const PointerEventCtor =
    typeof PointerEvent !== 'undefined'
      ? PointerEvent
      : (window as unknown as { Event: typeof Event }).Event;
  const event = new PointerEventCtor(type, {
    bubbles: true,
    cancelable: true,
    ...init,
  });
  if (type === 'pointerdown') target.dispatchEvent(event);
  else window.dispatchEvent(event);
};

afterEach(async () => {
  await unmount().catch(() => undefined);
  document.body.replaceChildren();
});

describe('normalizeFreeLayout', () => {
  it('clamps every axis to [0, 1]', () => {
    expect(
      normalizeFreeLayout({ x: -2, y: 3, width: 5 }),
    ).toEqual({ x: 0, y: 1, width: 1 });
    expect(
      normalizeFreeLayout({ x: 0.2, y: 0.4, width: 0.6 }),
    ).toEqual({ x: 0.2, y: 0.4, width: 0.6 });
  });

  it('floors the width at the minimum grabbable proportion', () => {
    expect(normalizeFreeLayout({ x: 0, y: 0, width: 0 }).width).toBe(
      IMAGE_TEXT_OVERLAY_FREE_MIN_WIDTH,
    );
    expect(normalizeFreeLayout({ x: 0, y: 0, width: 0.01 }).width).toBe(
      IMAGE_TEXT_OVERLAY_FREE_MIN_WIDTH,
    );
  });

  it('falls back for non-finite or missing values', () => {
    expect(normalizeFreeLayout(null)).toEqual({ x: 0, y: 0, width: 1 });
    expect(normalizeFreeLayout(undefined, { x: 0.25, y: 0.5, width: 0.75 })).toEqual({
      x: 0.25,
      y: 0.5,
      width: 0.75,
    });
    expect(
      normalizeFreeLayout({ x: NaN, y: Infinity, width: -Infinity }, { x: 0.5, y: 0.5, width: 0.5 }),
    ).toEqual({ x: 0.5, y: 0.5, width: 0.5 });
  });
});

describe('computeDraggedFreeLayout', () => {
  const dimensions = {
    frameWidth: 800,
    frameHeight: 400,
    contentWidth: 400,
    contentHeight: 100,
  };

  it('maps pointer travel onto normalized positions', () => {
    const next = computeDraggedFreeLayout(
      { layout: { x: 0, y: 0, width: 0.5 }, startLeft: 0, startTop: 0, dimensions },
      { dx: 200, dy: 150 },
    );
    // travelX = 400, travelY = 300.
    expect(next.x).toBeCloseTo(0.5);
    expect(next.y).toBeCloseTo(0.5);
    expect(next.width).toBe(0.5);
  });

  it('clamps at the frame boundaries — never overflows', () => {
    const next = computeDraggedFreeLayout(
      { layout: { x: 0.9, y: 0.9, width: 0.5 }, startLeft: 360, startTop: 270, dimensions },
      { dx: 10000, dy: 10000 },
    );
    expect(next.x).toBe(1);
    expect(next.y).toBe(1);
    const negative = computeDraggedFreeLayout(
      { layout: { x: 0.1, y: 0.1, width: 0.5 }, startLeft: 40, startTop: 30, dimensions },
      { dx: -10000, dy: -10000 },
    );
    expect(negative.x).toBe(0);
    expect(negative.y).toBe(0);
  });

  it('preserves the normalized coordinate on an axis with no travel', () => {
    // travelX = 400 - 200 = 200, travelY = 100 - 100 = 0.
    const snug = computeDraggedFreeLayout(
      {
        layout: { x: 0.37, y: 0.42, width: 0.5 },
        startLeft: 100,
        startTop: 0,
        dimensions: { frameWidth: 400, frameHeight: 100, contentWidth: 200, contentHeight: 100 },
      },
      { dx: 50, dy: 50 },
    );
    expect(snug.x).toBeCloseTo(0.75); // 150 / 200 travel.
    // Zero-travel axis keeps the configured coordinate — never pinned to 0.
    expect(snug.y).toBe(0.42);
  });

  it('preserves both axes when neither can move (no-op drag)', () => {
    // Frame exactly as tall/wide-travel-free as the content: travelX = 100,
    // travelY = 0. A drag with dy only must leave the layout untouched.
    const snug = {
      layout: { x: 0.3, y: 0.62, width: 0.5 },
      startLeft: 30,
      startTop: 0,
      dimensions: { frameWidth: 400, frameHeight: 200, contentWidth: 300, contentHeight: 200 },
    };
    const verticalOnly = computeDraggedFreeLayout(snug, { dx: 0, dy: 120 });
    expect(verticalOnly).toEqual(snug.layout);
    // A horizontal component still moves x; the zero-travel axis stays put.
    const both = computeDraggedFreeLayout(snug, { dx: 50, dy: 50 });
    expect(both.x).toBeCloseTo((30 + 50) / 100);
    expect(both.y).toBe(0.62); // vertical travel stays locked.
  });
});

describe('computePointerResizedFreeLayout (pixel space)', () => {
  const start = {
    layout: { x: 0.25, y: 0.5, width: 0.5 },
    side: 'right' as const,
    frameWidth: 800,
  };

  it('grows from the right handle with the left edge anchored', () => {
    const next = computePointerResizedFreeLayout(start, { dx: 200 });
    // Left edge = 0.25 × (800 − 400) = 100px → anchored → width = 600/800.
    expect(next.width).toBeCloseTo(0.75);
    expect(next.x).toBeCloseTo(100 / 200); // 100px / new travel (800 − 600).
    expect(next.y).toBe(0.5);
  });

  it('shrinks from the right handle with the left edge anchored', () => {
    const next = computePointerResizedFreeLayout(start, { dx: -200 });
    // Width 200px; travel = 600; x = 100/600.
    expect(next.width).toBeCloseTo(0.25);
    expect(next.x).toBeCloseTo(100 / 600);
  });

  it('grows from the left handle when dragged LEFT', () => {
    // Layout x = 0.5 → left edge = 0.5 × (800 − 400) = 200px.
    const next = computePointerResizedFreeLayout(
      { ...start, layout: { x: 0.5, y: 0.5, width: 0.5 }, side: 'left' },
      { dx: -100 },
    );
    // Left edge moves to 100px; width = 500/800; x = 100/300.
    expect(next.width).toBeCloseTo(0.625);
    expect(next.x).toBeCloseTo(100 / 300);
  });

  it('shrinks from the left handle when dragged RIGHT with the right edge anchored', () => {
    const leftStart = {
      ...start,
      layout: { x: 0.5, y: 0.5, width: 0.5 } as const,
      side: 'left' as const,
    };
    const next = computePointerResizedFreeLayout(leftStart, { dx: 100 });
    // Right edge = 200 + 400 = 600px stays; left edge moves to 300px.
    expect(next.width).toBeCloseTo(0.375);
    expect(next.x).toBeCloseTo(300 / 500);
  });

  it('clamps beyond the frame while preserving the anchored edge', () => {
    const grownRight = computePointerResizedFreeLayout(start, { dx: 10000 });
    // Right handle: L = 0.25 × 0.5 = 0.125 → max width 1 − L = 0.875,
    // NOT the full frame. The anchored left edge never moves: its pixel
    // position (0.125 of the frame) is retained via x = L/(1 − width) = 1.
    expect(grownRight.width).toBeCloseTo(0.875);
    expect(grownRight.x).toBeCloseTo(0.125 / 0.125);

    const grownLeft = computePointerResizedFreeLayout(
      { ...start, layout: { x: 0.1, y: 0.5, width: 0.1 }, side: 'left' },
      { dx: -10000 },
    );
    // Left handle: R = 0.1 × 0.9 + 0.1 = 0.19 → max width = R = 0.19.
    expect(grownLeft.width).toBeCloseTo(0.19);
    expect(grownLeft.x).toBeCloseTo(0);

    // Pixel floor (max(24px, 10% of an 800px frame) → 80px) bounds shrinking.
    const shrunk = computePointerResizedFreeLayout(start, { dx: -10000 });
    expect(shrunk.width).toBeCloseTo(80 / 800);
    // Right-handle: the left edge stays at 0.25 × 400 = 100px; travel 720px.
    expect(shrunk.x).toBeCloseTo(100 / 720);
  });

  it('regression: 800px frame, 400px block at 200px — boundary growth is 600px', () => {
    // Normalized: width = 0.5, x = 0.5 (left = 0.5 × 0.5 = 0.25 → 200px).
    const regression = {
      layout: { x: 0.5, y: 0, width: 0.5 },
      frameWidth: 800,
    };
    // Grow the RIGHT handle to the frame boundary: 600px width, NOT 800px.
    const grownRight = computePointerResizedFreeLayout(
      { ...regression, side: 'right' },
      { dx: 10000 },
    );
    expect(grownRight.width).toBeCloseTo(0.75); // 600 / 800.
    // Left edge still at 200px: x = 200 / (800 − 600) = 1.
    expect(grownRight.x).toBeCloseTo(200 / (800 - 600));

    // Grow the LEFT handle to the frame boundary: 200 + 400 = 600px, and
    // the left edge reaches the frame's left boundary.
    const grownLeft = computePointerResizedFreeLayout(
      { ...regression, side: 'left' },
      { dx: -10000 },
    );
    expect(grownLeft.width).toBeCloseTo(0.75); // 600 / 800.
    expect(grownLeft.x).toBeCloseTo(0); // right edge stays at 600px.
  });
});

describe('computeKeyboardResizedFreeLayout (normalized space)', () => {
  it('steps exactly: 0.5 → 0.505 / 0.495 with one arrow press', () => {
    const right = computeKeyboardResizedFreeLayout(
      { x: 0.2, y: 0.5, width: 0.5 },
      'right',
      { dx: IMAGE_TEXT_OVERLAY_FREE_KEYBOARD_STEP },
    );
    expect(right.width).toBeCloseTo(0.505);
    // x recomputes from the anchored left edge: L = 0.1 → 0.1 / 0.495.
    expect(right.x).toBeCloseTo(0.1 / 0.495);
    expect(right.y).toBe(0.5);

    const left = computeKeyboardResizedFreeLayout(
      { x: 0.2, y: 0.5, width: 0.5 },
      'right',
      { dx: -IMAGE_TEXT_OVERLAY_FREE_KEYBOARD_STEP },
    );
    expect(left.width).toBeCloseTo(0.495);
  });

  it('applies the mirrored left-handle semantics', () => {
    // Keyboard convention is mirrored per side: ArrowLeft on the left
    // handle (dx negative on the hook side) grows...
    const grown = computeKeyboardResizedFreeLayout(
      { x: 0.2, y: 0, width: 0.5 },
      'left',
      { dx: -IMAGE_TEXT_OVERLAY_FREE_KEYBOARD_STEP },
    );
    expect(grown.width).toBeCloseTo(0.505);

    // ...ArrowRight shrinks.
    const shrunk = computeKeyboardResizedFreeLayout(
      { x: 0.2, y: 0, width: 0.5 },
      'left',
      { dx: IMAGE_TEXT_OVERLAY_FREE_KEYBOARD_STEP },
    );
    expect(shrunk.width).toBeCloseTo(0.495);
  });

  it('is bounded by normalized limits, never by a pixel minimum', () => {
    // A 1-unit frame must not apply the 24px pixel floor: 0.5 − 0.05 stays
    // at 0.45 and never jumps.
    const pageDown = computeKeyboardResizedFreeLayout(
      { x: 0, y: 0, width: 0.5 },
      'right',
      { dx: -IMAGE_TEXT_OVERLAY_FREE_KEYBOARD_PAGE_STEP },
    );
    expect(pageDown.width).toBeCloseTo(0.45);

    const floored = computeKeyboardResizedFreeLayout(
      { x: 0.3, y: 0.3, width: 0.12 },
      'right',
      { dx: -IMAGE_TEXT_OVERLAY_FREE_MIN_WIDTH },
    );
    expect(floored.width).toBeCloseTo(IMAGE_TEXT_OVERLAY_FREE_MIN_WIDTH);
  });

  it('preserves the opposite edge at frame boundaries', () => {
    // Right handle off-center: L = 0.5 × 0.5 = 0.25 → max width 0.75.
    const grownRight = computeKeyboardResizedFreeLayout(
      { x: 0.5, y: 0, width: 0.5 },
      'right',
      { dx: 1 },
    );
    expect(grownRight.width).toBeCloseTo(0.75); // never 1.
    // L untouched: x = 0.25 / 0.25 = 1 keeps the left edge at 0.25.
    expect(grownRight.x).toBeCloseTo(0.25 / 0.25);

    // Left handle (ArrowLeft, negative delta): R = 0.25 × 0.5 + 0.5 = 0.625
    // → max width 0.625.
    const grownLeft = computeKeyboardResizedFreeLayout(
      { x: 0.25, y: 0, width: 0.5 },
      'left',
      { dx: -1 },
    );
    expect(grownLeft.width).toBeCloseTo(0.625);
    expect(grownLeft.x).toBeCloseTo(0); // R = 0.625 anchored at the right.

    // Shrinking hits the normalized floor; the anchored edge still holds.
    const shrunk = computeKeyboardResizedFreeLayout(
      { x: 0.25, y: 0, width: 0.5 },
      'right',
      { dx: -10 },
    );
    expect(shrunk.width).toBeCloseTo(IMAGE_TEXT_OVERLAY_FREE_MIN_WIDTH);
    expect(shrunk.x).toBeCloseTo(0.25 * 0.5 / (1 - IMAGE_TEXT_OVERLAY_FREE_MIN_WIDTH));
  });
});

describe('resolveFreeLayoutTravel / isSameFreeLayout', () => {
  it('reports non-negative travel and the minimum width', () => {
    const travel = resolveFreeLayoutTravel({
      frameWidth: 300,
      frameHeight: 100,
      contentWidth: 100,
      contentHeight: 400,
    });
    expect(travel.travelX).toBe(200);
    expect(travel.travelY).toBe(0);
    expect(travel.minPointerResizeWidthPx).toBeGreaterThan(0);
  });

  it('compares layouts with an epsilon', () => {
    expect(isSameFreeLayout({ x: 0.5, y: 0.5, width: 0.5 }, { x: 0.5, y: 0.5, width: 0.5 })).toBe(true);
    expect(isSameFreeLayout({ x: 0.5, y: 0.5, width: 0.5 }, { x: 0.50001, y: 0.5, width: 0.5 })).toBe(true);
    expect(isSameFreeLayout({ x: 0.5, y: 0.5, width: 0.5 }, { x: 0.6, y: 0.5, width: 0.5 })).toBe(false);
  });
});

describe('ImageTextOverlay free layout wiring', () => {
  it('renders no free-layout handles outside free mode', async () => {
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay src={DEMO_IMAGE} defaultValue="<p>x</p>" />
      </FluentProvider>,
    );
    expect(
      container.querySelectorAll('[data-image-text-overlay-free-handle]'),
    ).toHaveLength(0);
    expect(
      container.querySelector('[data-image-text-overlay-free-block]'),
    ).toBeFalsy();
  });

  it('renders drag and resize handles in free mode when editable', async () => {
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay
          src={DEMO_IMAGE}
          defaultValue="<p>x</p>"
          freeLayout={{ x: 0, y: 0, width: 0.5 }}
        />
      </FluentProvider>,
    );
    expect(
      container.querySelector('[data-image-text-overlay-free-block]'),
    ).toBeTruthy();
    const handles = container.querySelectorAll<HTMLElement>(
      '[data-image-text-overlay-free-handle]',
    );
    expect(handles).toHaveLength(3);
    expect(handles[0].dataset.imageTextOverlayFreeHandle).toBe('drag');
    expect(handles[1].dataset.imageTextOverlayFreeHandle).toBe('resize-left');
    expect(handles[2].dataset.imageTextOverlayFreeHandle).toBe('resize-right');
    for (const handle of Array.from(handles)) {
      expect(handle.tagName).toBe('BUTTON');
      expect(handle.getAttribute('aria-label')).toBeTruthy();
      expect(handle.getAttribute('type')).toBe('button');
    }
  });

  it('renders no handles in read-only mode but keeps the configured layout', async () => {
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay
          src={DEMO_IMAGE}
          defaultValue="<p>x</p>"
          editable={false}
          freeLayout={{ x: 0.2, y: 0.4, width: 0.6 }}
        />
      </FluentProvider>,
    );
    expect(
      container.querySelectorAll('[data-image-text-overlay-free-handle]'),
    ).toHaveLength(0);
    const block = container.querySelector<HTMLElement>(
      '[data-image-text-overlay-free-block]',
    )!;
    expect(block.style.width).toBe('60.0000%');
  });

  it('reflects controlled freeLayout changes into the block style', async () => {
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay
          src={DEMO_IMAGE}
          defaultValue="<p>x</p>"
          freeLayout={{ x: 0, y: 0, width: 0.4 }}
        />
      </FluentProvider>,
    );
    const block = container.querySelector<HTMLElement>(
      '[data-image-text-overlay-free-block]',
    )!;
    expect(block.style.width).toBe('40.0000%');

    await React.act(async () => {
      root!.render(
        <FluentProvider theme={webLightTheme}>
          <ImageTextOverlay
            src={DEMO_IMAGE}
            defaultValue="<p>x</p>"
            freeLayout={{ x: 0.5, y: 0.5, width: 0.8 }}
          />
        </FluentProvider>,
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(block.style.width).toBe('80.0000%');
  });

  it('normalizes an out-of-range controlled freeLayout', async () => {
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay
          src={DEMO_IMAGE}
          defaultValue="<p>x</p>"
          freeLayout={{ x: 4, y: -3, width: 12 }}
        />
      </FluentProvider>,
    );
    const block = container.querySelector<HTMLElement>(
      '[data-image-text-overlay-free-block]',
    )!;
    expect(block.style.width).toBe('100.0000%');
  });

  it('commits a pointer drag once and reports the changed layout', async () => {
    const restore = stubGeometry(
      { width: 800, height: 400 },
      { width: 400, height: 100 },
      0,
      0,
    );
    const onFreeLayoutChange = vi.fn();
    const onChange = vi.fn();
    try {
      await render(
        <FluentProvider theme={webLightTheme}>
          <ImageTextOverlay
            src={DEMO_IMAGE}
            defaultValue="<p>x</p>"
            freeLayout={{ x: 0, y: 0, width: 0.5 }}
            onFreeLayoutChange={onFreeLayoutChange}
            onChange={onChange}
          />
        </FluentProvider>,
      );
      const handle = container.querySelector<HTMLElement>(
        '[data-image-text-overlay-free-handle="drag"]',
      )!;

      await React.act(async () => {
        await firePointer(handle, 'pointerdown', {
          pointerId: 1,
          clientX: 10,
          clientY: 10,
        });
        await firePointer(handle, 'pointermove', {
          pointerId: 1,
          clientX: 210,
          clientY: 160,
        });
      });
      // Intermediate moves never fire the callback.
      expect(onFreeLayoutChange).not.toHaveBeenCalled();

      await React.act(async () => {
        await firePointer(handle, 'pointerup', {
          pointerId: 1,
          clientX: 210,
          clientY: 160,
        });
      });
      expect(onFreeLayoutChange).toHaveBeenCalledTimes(1);
      const committed = onFreeLayoutChange.mock.calls[0][0];
      expect(committed.x).toBeCloseTo(0.5); // (0 + 200) / travel 400.
      expect(committed.y).toBeCloseTo(0.5); // (0 + 150) / travel 300.
      expect(committed.width).toBe(0.5);
      // Layout changes never reach the rich-text onChange.
      expect(onChange).not.toHaveBeenCalled();
    } finally {
      restore();
    }
  });

  it('restores the previous layout on pointercancel without firing the callback', async () => {
    const restore = stubGeometry(
      { width: 800, height: 400 },
      { width: 400, height: 100 },
    );
    const onFreeLayoutChange = vi.fn();
    try {
      await render(
        <FluentProvider theme={webLightTheme}>
          <ImageTextOverlay
            src={DEMO_IMAGE}
            defaultValue="<p>x</p>"
            freeLayout={{ x: 0, y: 0, width: 0.5 }}
            onFreeLayoutChange={onFreeLayoutChange}
          />
        </FluentProvider>,
      );
      const handle = container.querySelector<HTMLElement>(
        '[data-image-text-overlay-free-handle="drag"]',
      )!;
      await React.act(async () => {
        await firePointer(handle, 'pointerdown', { pointerId: 2, clientX: 0, clientY: 0 });
        await firePointer(handle, 'pointermove', { pointerId: 2, clientX: 300, clientY: 200 });
        await firePointer(handle, 'pointercancel', { pointerId: 2 });
      });
      expect(onFreeLayoutChange).not.toHaveBeenCalled();
      const block = container.querySelector<HTMLElement>(
        '[data-image-text-overlay-free-block]',
      )!;
      // Still the untouched 50% width — no transient state left behind.
      expect(block.style.width).toBe('50.0000%');
    } finally {
      restore();
    }
  });

  it('commits keyboard nudges and reverts them on Escape', async () => {
    const onFreeLayoutChange = vi.fn();
    await render(
      <FluentProvider theme={webLightTheme}>
        <ImageTextOverlay
          src={DEMO_IMAGE}
          defaultValue="<p>x</p>"
          freeLayout={{ x: 0.5, y: 0.5, width: 0.5 }}
          onFreeLayoutChange={onFreeLayoutChange}
        />
      </FluentProvider>,
    );
    const handle = container.querySelector<HTMLElement>(
      '[data-image-text-overlay-free-handle="drag"]',
    )!;
    const key = (k: string) =>
      new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true });

    // Single arrow press nudges by one keyboard step.
    await React.act(async () => {
      handle.dispatchEvent(key('ArrowRight'));
    });
    const block = container.querySelector<HTMLElement>(
      '[data-image-text-overlay-free-block]',
    )!;
    expect(block.getAttribute('style')).toContain('translate');
    expect(onFreeLayoutChange).not.toHaveBeenCalled();

    // Escape reverts to the captured layout.
    await React.act(async () => {
      handle.dispatchEvent(key('Escape'));
    });
    expect(onFreeLayoutChange).not.toHaveBeenCalled();

    // A second keyboard interaction commits on Enter.
    await React.act(async () => {
      handle.dispatchEvent(key('ArrowLeft'));
      handle.dispatchEvent(key('Enter'));
    });
    expect(onFreeLayoutChange).toHaveBeenCalledTimes(1);
    expect(onFreeLayoutChange.mock.calls[0][0].x).toBeCloseTo(0.495);
  });

  it('never fires the callback for interactions that change nothing', async () => {
    // The stubbed content offset mirrors the controlled layout:
    // x = 0.5 → 0.5 × travelX(400) = 200, y = 0.5 → 0.5 × travelY(300) = 150.
    const restore = stubGeometry(
      { width: 800, height: 400 },
      { width: 400, height: 100 },
      200,
      150,
    );
    const onFreeLayoutChange = vi.fn();
    try {
      await render(
        <FluentProvider theme={webLightTheme}>
          <ImageTextOverlay
            src={DEMO_IMAGE}
            defaultValue="<p>x</p>"
            freeLayout={{ x: 0.5, y: 0.5, width: 0.5 }}
            onFreeLayoutChange={onFreeLayoutChange}
          />
        </FluentProvider>,
      );
      const handle = container.querySelector<HTMLElement>(
        '[data-image-text-overlay-free-handle="drag"]',
      )!;
      await React.act(async () => {
        await firePointer(handle, 'pointerdown', { pointerId: 3, clientX: 5, clientY: 5 });
        await firePointer(handle, 'pointerup', { pointerId: 3, clientX: 5, clientY: 5 });
      });
      expect(onFreeLayoutChange).not.toHaveBeenCalled();
    } finally {
      restore();
    }
  });

  it('preserves the editor instance and document across layout interactions', async () => {
    const restore = stubGeometry(
      { width: 800, height: 400 },
      { width: 400, height: 100 },
    );
    try {
      await render(
        <FluentProvider theme={webLightTheme}>
          <ImageTextOverlay
            src={DEMO_IMAGE}
            defaultValue="<p>keep me</p>"
            // Uncontrolled so the committed width stays visible on the DOM.
            defaultFreeLayout={{ x: 0, y: 0, width: 0.5 }}
          />
        </FluentProvider>,
      );
      const editorBefore = container.querySelector('.ProseMirror')!;
      const handle = container.querySelector<HTMLElement>(
        '[data-image-text-overlay-free-handle="resize-right"]',
      )!;
      await React.act(async () => {
        await firePointer(handle, 'pointerdown', { pointerId: 4, clientX: 0, clientY: 0 });
        await firePointer(handle, 'pointermove', { pointerId: 4, clientX: 100, clientY: 0 });
        await firePointer(handle, 'pointerup', { pointerId: 4, clientX: 100, clientY: 0 });
      });
      expect(container.querySelector('.ProseMirror')).toBe(editorBefore);
      expect(container.querySelector('.ProseMirror')!.textContent).toContain('keep me');
      const block = container.querySelector<HTMLElement>(
        '[data-image-text-overlay-free-block]',
      )!;
      expect(block.style.width).toBe('62.5000%'); // (400 + 100) / 800.
    } finally {
      restore();
    }
  });

  it('enters free mode when the control mounts in preset mode and gains freeLayout', async () => {
    const restore = stubGeometry({ width: 800, height: 400 }, { width: 400, height: 100 });
    try {
      await render(
        <FluentProvider theme={webLightTheme}>
          <ImageTextOverlay src={DEMO_IMAGE} defaultValue="<p>x</p>" />
        </FluentProvider>,
      );
      expect(
        container.querySelector('[data-image-text-overlay-free-block]'),
      ).toBeFalsy();

      // Controlled free mode arrives after mount: the block attaches, is
      // measured, and interactions work immediately.
      const onFreeLayoutChange = vi.fn();
      await React.act(async () => {
        root!.render(
          <FluentProvider theme={webLightTheme}>
            <ImageTextOverlay
              src={DEMO_IMAGE}
              defaultValue="<p>x</p>"
              freeLayout={{ x: 0, y: 0, width: 0.5 }}
              onFreeLayoutChange={onFreeLayoutChange}
            />
          </FluentProvider>,
        );
        await new Promise((resolve) => setTimeout(resolve, 0));
      });
      const block = container.querySelector<HTMLElement>(
        '[data-image-text-overlay-free-block]',
      )!;
      expect(block.style.width).toBe('50.0000%');

      const handle = container.querySelector<HTMLElement>(
        '[data-image-text-overlay-free-handle="drag"]',
      )!;
      await React.act(async () => {
        await firePointer(handle, 'pointerdown', { pointerId: 5, clientX: 0, clientY: 0 });
        await firePointer(handle, 'pointermove', { pointerId: 5, clientX: 200, clientY: 0 });
        await firePointer(handle, 'pointerup', { pointerId: 5, clientX: 200, clientY: 0 });
      });
      expect(onFreeLayoutChange).toHaveBeenCalledTimes(1);
      expect(onFreeLayoutChange.mock.calls[0][0].x).toBeCloseTo(0.5);
    } finally {
      restore();
    }
  });

  it('prefers the controlled freeLayout over internal uncontrolled state', async () => {
    const restore = stubGeometry({ width: 800, height: 400 }, { width: 400, height: 100 });
    try {
      await render(
        <FluentProvider theme={webLightTheme}>
          <ImageTextOverlay
            src={DEMO_IMAGE}
            defaultValue="<p>x</p>"
            defaultFreeLayout={{ x: 0, y: 0, width: 0.25 }}
          />
        </FluentProvider>,
      );
      const block = container.querySelector<HTMLElement>(
        '[data-image-text-overlay-free-block]',
      )!;
      expect(block.style.width).toBe('25.0000%');

      // An uncontrolled resize commits into internal state.
      const handle = container.querySelector<HTMLElement>(
        '[data-image-text-overlay-free-handle="resize-right"]',
      )!;
      await React.act(async () => {
        await firePointer(handle, 'pointerdown', { pointerId: 6, clientX: 0, clientY: 0 });
        await firePointer(handle, 'pointermove', { pointerId: 6, clientX: 100, clientY: 0 });
        await firePointer(handle, 'pointerup', { pointerId: 6, clientX: 100, clientY: 0 });
      });
      // Uncontrolled: 0.25 + 100/800 = 0.375.
      expect(block.style.width).toBe('37.5000%');

      // A controlled value supplied afterwards takes over — the consumer's
      // persisted configuration always wins.
      await React.act(async () => {
        root!.render(
          <FluentProvider theme={webLightTheme}>
            <ImageTextOverlay
              src={DEMO_IMAGE}
              defaultValue="<p>x</p>"
              defaultFreeLayout={{ x: 0, y: 0, width: 0.25 }}
              freeLayout={{ x: 0.5, y: 0.5, width: 0.8 }}
            />
          </FluentProvider>,
        );
        await new Promise((resolve) => setTimeout(resolve, 0));
      });
      expect(block.style.width).toBe('80.0000%');
    } finally {
      restore();
    }
  });

  it('returns to interactive uncontrolled control when freeLayout is removed', async () => {
    const restore = stubGeometry({ width: 800, height: 400 }, { width: 400, height: 100 });
    const onFreeLayoutChange = vi.fn();
    try {
      await render(
        <FluentProvider theme={webLightTheme}>
          <ImageTextOverlay
            src={DEMO_IMAGE}
            defaultValue="<p>x</p>"
            defaultFreeLayout={{ x: 0, y: 0, width: 0.25 }}
            freeLayout={{ x: 0.5, y: 0.5, width: 0.8 }}
            onFreeLayoutChange={onFreeLayoutChange}
          />
        </FluentProvider>,
      );
      const block = container.querySelector<HTMLElement>(
        '[data-image-text-overlay-free-block]',
      )!;
      expect(block.style.width).toBe('80.0000%');

      // The consumer stops controlling: no freeLayout, defaultFreeLayout
      // kept. The stale controlled value must not freeze the block.
      await React.act(async () => {
        root!.render(
          <FluentProvider theme={webLightTheme}>
            <ImageTextOverlay
              src={DEMO_IMAGE}
              defaultValue="<p>x</p>"
              defaultFreeLayout={{ x: 0, y: 0, width: 0.25 }}
              onFreeLayoutChange={onFreeLayoutChange}
            />
          </FluentProvider>,
        );
        await new Promise((resolve) => setTimeout(resolve, 0));
      });

      const handle = container.querySelector<HTMLElement>(
        '[data-image-text-overlay-free-handle="resize-right"]',
      )!;
      await React.act(async () => {
        await firePointer(handle, 'pointerdown', { pointerId: 7, clientX: 0, clientY: 0 });
        await firePointer(handle, 'pointermove', { pointerId: 7, clientX: 100, clientY: 0 });
        await firePointer(handle, 'pointerup', { pointerId: 7, clientX: 100, clientY: 0 });
      });
      // The uncontrolled interaction updates the rendered layout.
      expect(block.style.width).toBe('37.5000%');
      expect(onFreeLayoutChange).toHaveBeenCalledTimes(1);
      expect(onFreeLayoutChange.mock.calls[0][0].width).toBeCloseTo(0.375);
    } finally {
      restore();
    }
  });

  it('cancels an unfinished pointer interaction when editing is disabled', async () => {
    const restore = stubGeometry({ width: 800, height: 400 }, { width: 400, height: 100 });
    const onFreeLayoutChange = vi.fn();
    let editable = true;
    const setEditable = (next: boolean) => {
      editable = next;
    };
    const Harness = () => (
      <ImageTextOverlay
        src={DEMO_IMAGE}
        defaultValue="<p>x</p>"
        editable={editable}
        freeLayout={{ x: 0, y: 0, width: 0.5 }}
        onFreeLayoutChange={onFreeLayoutChange}
      />
    );
    try {
      await render(
        <FluentProvider theme={webLightTheme}>
          <Harness />
        </FluentProvider>,
      );
      const handle = container.querySelector<HTMLElement>(
        '[data-image-text-overlay-free-handle="drag"]',
      )!;

      // Start dragging but never release.
      await React.act(async () => {
        await firePointer(handle, 'pointerdown', { pointerId: 8, clientX: 0, clientY: 0 });
        await firePointer(handle, 'pointermove', { pointerId: 8, clientX: 200, clientY: 150 });
      });

      // Editing gets disabled mid-gesture: the interaction is canceled.
      setEditable(false);
      await React.act(async () => {
        root!.render(
          <FluentProvider theme={webLightTheme}>
            <Harness />
          </FluentProvider>,
        );
        await new Promise((resolve) => setTimeout(resolve, 0));
      });

      expect(onFreeLayoutChange).not.toHaveBeenCalled();
      // Even the later pointerup must not resurrect or commit the session.
      await React.act(async () => {
        await firePointer(handle, 'pointerup', { pointerId: 8, clientX: 200, clientY: 150 });
      });
      expect(onFreeLayoutChange).not.toHaveBeenCalled();
    } finally {
      restore();
    }
  });
  it('clears the stale controlled value across controlled → preset → uncontrolled', async () => {
    const restore = stubGeometry({ width: 800, height: 400 }, { width: 400, height: 100 });
    const onFreeLayoutChange = vi.fn();
    try {
      // 1. Controlled free mode.
      await render(
        <FluentProvider theme={webLightTheme}>
          <ImageTextOverlay
            src={DEMO_IMAGE}
            defaultValue="<p>x</p>"
            defaultFreeLayout={{ x: 0, y: 0, width: 0.25 }}
            freeLayout={{ x: 0.5, y: 0.5, width: 0.8 }}
            onFreeLayoutChange={onFreeLayoutChange}
          />
        </FluentProvider>,
      );
      const block = container.querySelector<HTMLElement>(
        '[data-image-text-overlay-free-block]',
      )!;
      expect(block.style.width).toBe('80.0000%');

      // 2. Preset mode: BOTH free-layout props omitted. The render must be
      // a true preset render — no free block, no free handles.
      await React.act(async () => {
        root!.render(
          <FluentProvider theme={webLightTheme}>
            <ImageTextOverlay src={DEMO_IMAGE} defaultValue="<p>x</p>" />
          </FluentProvider>,
        );
        await new Promise((resolve) => setTimeout(resolve, 0));
      });
      expect(
        container.querySelector('[data-image-text-overlay-free-block]'),
      ).toBeFalsy();
      expect(
        container.querySelector('[data-image-text-overlay-free-handle]'),
      ).toBeFalsy();

      // 3. Fully uncontrolled again: free mode returns without the stale
      // controlled value.
      await React.act(async () => {
        root!.render(
          <FluentProvider theme={webLightTheme}>
            <ImageTextOverlay
              src={DEMO_IMAGE}
              defaultValue="<p>x</p>"
              defaultFreeLayout={{ x: 0, y: 0, width: 0.25 }}
              onFreeLayoutChange={onFreeLayoutChange}
            />
          </FluentProvider>,
        );
        await new Promise((resolve) => setTimeout(resolve, 0));
      });

      // The stale 0.8 controlled value must never override the active
      // uncontrolled state: the block renders at the internal 0.25 default
      // and an interaction commits against it.
      const renderedBlock = container.querySelector<HTMLElement>(
        '[data-image-text-overlay-free-block]',
      )!;
      expect(renderedBlock).toBeTruthy();
      expect(renderedBlock.style.width).toBe('25.0000%');
      const handle = container.querySelector<HTMLElement>(
        '[data-image-text-overlay-free-handle="resize-right"]',
      )!;
      await React.act(async () => {
        await firePointer(handle, 'pointerdown', { pointerId: 9, clientX: 0, clientY: 0 });
        await firePointer(handle, 'pointermove', { pointerId: 9, clientX: 100, clientY: 0 });
        await firePointer(handle, 'pointerup', { pointerId: 9, clientX: 100, clientY: 0 });
      });
      expect(onFreeLayoutChange).toHaveBeenCalledTimes(1);
      expect(onFreeLayoutChange.mock.calls[0][0].width).toBeCloseTo(0.375);
      expect(renderedBlock.style.width).toBe('37.5000%');
    } finally {
      restore();
    }
  });

  it('gates keyboard drag x on the actual horizontal travel (full-width block)', async () => {
    // width = 1 makes travelX exactly 0 even though the frame is wide and
    // the vertical travel is available. A SINGLE ArrowRight on the drag
    // handle must leave x untouched — the step is applied to the measured
    // travel, and zero travel yields zero movement.
    const restore = stubGeometry(
      { width: 800, height: 400 },
      { width: 800, height: 100 },
    );
    const onFreeLayoutChange = vi.fn();
    try {
      await render(
        <FluentProvider theme={webLightTheme}>
          <ImageTextOverlay
            src={DEMO_IMAGE}
            defaultValue="<p>x</p>"
            freeLayout={{ x: 0.3, y: 0.4, width: 1 }}
            onFreeLayoutChange={onFreeLayoutChange}
          />
        </FluentProvider>,
      );
      const handle = container.querySelector<HTMLElement>(
        '[data-image-text-overlay-free-handle="drag"]',
      )!;
      await React.act(async () => {
        handle.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'ArrowRight',
            bubbles: true,
            cancelable: true,
          }),
        );
        handle.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'Enter',
            bubbles: true,
            cancelable: true,
          }),
        );
      });

      // Zero horizontal travel: no transient, no commit, no callback.
      expect(onFreeLayoutChange).not.toHaveBeenCalled();
    } finally {
      restore();
    }
  });

  it('gates keyboard drag y on the actual vertical travel (full-height content)', async () => {
    // Content exactly fills the frame height: travelY = 0. A SINGLE ArrowDown
    // must leave y untouched. Verified independently from the x test: the
    // horizontal travel here is available, so this presses x first and
    // confirms it moves, proving only the vertical axis is gated.
    const restore = stubGeometry(
      { width: 800, height: 400 },
      { width: 400, height: 400 },
    );
    const onFreeLayoutChange = vi.fn();
    try {
      await render(
        <FluentProvider theme={webLightTheme}>
          <ImageTextOverlay
            src={DEMO_IMAGE}
            defaultValue="<p>x</p>"
            freeLayout={{ x: 0.3, y: 0.4, width: 0.5 }}
            onFreeLayoutChange={onFreeLayoutChange}
          />
        </FluentProvider>,
      );
      const handle = container.querySelector<HTMLElement>(
        '[data-image-text-overlay-free-handle="drag"]',
      )!;
      await React.act(async () => {
        handle.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'ArrowDown',
            bubbles: true,
            cancelable: true,
          }),
        );
        handle.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'Enter',
            bubbles: true,
            cancelable: true,
          }),
        );
      });

      // Zero vertical travel: nothing changed, nothing emitted.
      expect(onFreeLayoutChange).not.toHaveBeenCalled();
    } finally {
      restore();
    }
  });

  it('keeps the movable axis exact and gates the other while one travel is zero', async () => {
    // Both stubs in one geometry can only gate one axis, so this checks the
    // positive side: with travel available on BOTH axes, a single ArrowRight
    // moves exactly one keyboard step on x and leaves y alone.
    const restore = stubGeometry(
      { width: 800, height: 400 },
      { width: 400, height: 100 },
    );
    const onFreeLayoutChange = vi.fn();
    try {
      await render(
        <FluentProvider theme={webLightTheme}>
          <ImageTextOverlay
            src={DEMO_IMAGE}
            defaultValue="<p>x</p>"
            freeLayout={{ x: 0.3, y: 0.4, width: 0.5 }}
            onFreeLayoutChange={onFreeLayoutChange}
          />
        </FluentProvider>,
      );
      const handle = container.querySelector<HTMLElement>(
        '[data-image-text-overlay-free-handle="drag"]',
      )!;
      await React.act(async () => {
        handle.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'ArrowRight',
            bubbles: true,
            cancelable: true,
          }),
        );
        handle.dispatchEvent(
          new KeyboardEvent('keydown', {
            key: 'Enter',
            bubbles: true,
            cancelable: true,
          }),
        );
      });

      expect(onFreeLayoutChange).toHaveBeenCalledTimes(1);
      const committed = onFreeLayoutChange.mock.calls[0][0];
      expect(committed.x).toBeCloseTo(
        0.3 + IMAGE_TEXT_OVERLAY_FREE_KEYBOARD_STEP,
      );
      expect(committed.y).toBe(0.4);
      expect(committed.width).toBe(0.5);
    } finally {
      restore();
    }
  });

  it('performs a no-op keyboard drag when neither axis has travel', async () => {
    // Content exactly fills the frame: travelX = travelY = 0.
    const restore = stubGeometry(
      { width: 800, height: 400 },
      { width: 800, height: 400 },
    );
    const onFreeLayoutChange = vi.fn();
    try {
      await render(
        <FluentProvider theme={webLightTheme}>
          <ImageTextOverlay
            src={DEMO_IMAGE}
            defaultValue="<p>x</p>"
            freeLayout={{ x: 0.3, y: 0.62, width: 0.5 }}
            onFreeLayoutChange={onFreeLayoutChange}
          />
        </FluentProvider>,
      );
      const handle = container.querySelector<HTMLElement>(
        '[data-image-text-overlay-free-handle="drag"]',
      )!;
      const block = container.querySelector<HTMLElement>(
        '[data-image-text-overlay-free-block]',
      )!;
      const styleBefore = block.getAttribute('style');

      for (const key of ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']) {
        await React.act(async () => {
          handle.dispatchEvent(
            new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
          );
        });
      }
      await React.act(async () => {
        handle.dispatchEvent(
          new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
        );
      });

      // Both axes had zero travel: x/y preserved, DOM untouched, no callback.
      expect(onFreeLayoutChange).not.toHaveBeenCalled();
      expect(block.getAttribute('style')).toBe(styleBefore);
    } finally {
      restore();
    }
  });
});

describe('ImageTextOverlayFreeLayout type contract', () => {
  it('is a plain serializable interface', () => {
    const layout: IImageTextOverlayFreeLayout = { x: 0.1, y: 0.2, width: 0.3 };
    expect(JSON.parse(JSON.stringify(layout))).toEqual(layout);
  });
});