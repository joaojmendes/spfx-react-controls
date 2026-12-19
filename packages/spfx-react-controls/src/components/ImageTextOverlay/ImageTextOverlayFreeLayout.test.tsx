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
  computeResizedFreeLayout,
  isSameFreeLayout,
  normalizeFreeLayout,
  resolveFreeLayoutTravel,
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

  it('pins an axis with no travel', () => {
    // travelX = 400 - 200 = 200, travelY = 100 - 100 = 0.
    const snug = computeDraggedFreeLayout(
      {
        layout: { x: 0.5, y: 0.5, width: 0.5 },
        startLeft: 100,
        startTop: 0,
        dimensions: { frameWidth: 400, frameHeight: 100, contentWidth: 200, contentHeight: 100 },
      },
      { dx: 50, dy: 50 },
    );
    expect(snug.x).toBeCloseTo(0.75); // 150 / 200 travel.
    expect(snug.y).toBe(0); // vertical travel is zero.
  });
});

describe('computeResizedFreeLayout', () => {
  it('keeps the anchored edge fixed and clamps the width', () => {
    const start = {
      layout: { x: 0.25, y: 0.5, width: 0.5 },
      side: 'right' as const,
      startLeft: 100,
      frameWidth: 800,
      startContentWidth: 400,
    };
    const wider = computeResizedFreeLayout(start, { dx: 200 });
    // Left edge stays at 100px; width becomes 600/800 = 0.75.
    expect(wider.width).toBeCloseTo(0.75);
    expect(wider.y).toBe(0.5);

    const clamped = computeResizedFreeLayout(start, { dx: 10000 });
    expect(clamped.width).toBe(1);

    const floored = computeResizedFreeLayout(start, { dx: -10000 });
    expect(floored.width).toBeGreaterThanOrEqual(IMAGE_TEXT_OVERLAY_FREE_MIN_WIDTH);
  });

  it('derives x so the opposite edge does not move', () => {
    // Shrinking from the right keeps the left edge at 100px.
    const shrunk = computeResizedFreeLayout(
      {
        layout: { x: 0.25, y: 0, width: 0.5 },
        side: 'right',
        startLeft: 100,
        frameWidth: 800,
        startContentWidth: 400,
      },
      { dx: -200 },
    );
    // Width 200px; travel = 600; x = 100/600.
    expect(shrunk.width).toBeCloseTo(0.25);
    expect(shrunk.x).toBeCloseTo(100 / 600);
  });

  it('never lets the width exceed the frame', () => {
    const grown = computeResizedFreeLayout(
      {
        layout: { x: 0, y: 0, width: 0.9 },
        side: 'left',
        startLeft: 80,
        frameWidth: 800,
        startContentWidth: 720,
      },
      { dx: 10000 },
    );
    expect(grown.width).toBe(1);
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
    expect(travel.minWidthPx).toBeGreaterThan(0);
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
});

describe('ImageTextOverlayFreeLayout type contract', () => {
  it('is a plain serializable interface', () => {
    const layout: IImageTextOverlayFreeLayout = { x: 0.1, y: 0.2, width: 0.3 };
    expect(JSON.parse(JSON.stringify(layout))).toEqual(layout);
  });
});