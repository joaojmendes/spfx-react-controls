import { expect, test, type Locator, type Page } from '@playwright/test';

const ROUTE = '/#/__e2e__/image-text-overlay';

const harnessUrl = (query = ''): string =>
  `${ROUTE}${query ? `?${query}` : ''}`;

const frame = (page: Page): Locator =>
  page.locator('[data-image-text-overlay-frame]').first();
const freeBlock = (page: Page): Locator =>
  page.locator('[data-image-text-overlay-free-block]').first();
const editorArea = (page: Page): Locator =>
  page.locator('.ProseMirror').first();
const textToolbar = (page: Page): Locator =>
  page.locator('[aria-label="Text formatting"]').first();
const dragHandle = (page: Page): Locator =>
  page.locator('[data-image-text-overlay-free-handle="drag"]').first();
const resizeHandle = (page: Page, side: 'left' | 'right'): Locator =>
  page
    .locator(`[data-image-text-overlay-free-handle="resize-${side}"]`)
    .first();

const serializedHtml = async (page: Page): Promise<string> =>
  page
    .locator('[data-testid="serialized-html"]')
    .evaluate((node) => node.textContent ?? '');
const committedFreeLayout = async (
  page: Page,
): Promise<{ x: number; y: number; width: number } | null> =>
  page
    .locator('[data-testid="free-layout"]')
    .evaluate((node) => JSON.parse(node.textContent ?? 'null'));
const freeLayoutChangeCount = async (page: Page): Promise<number> =>
  page
    .locator('[data-testid="free-layout-change-count"]')
    .evaluate((node) => Number(node.textContent ?? '0'));

async function openHarness(page: Page, query = ''): Promise<void> {
  await page.goto(harnessUrl(query), { waitUntil: 'domcontentloaded' });
  await editorArea(page).waitFor({ state: 'visible', timeout: 30000 });
  await expect(page.locator('[data-testid="image-text-overlay-e2e-page"]')).toBeVisible();
}

/** Real geometry of the block relative to the frame (transform included). */
const blockGeometry = async (page: Page): Promise<{
  left: number;
  top: number;
  width: number;
  height: number;
  frameWidth: number;
  frameHeight: number;
}> =>
  page.evaluate(() => {
    const frameEl = document.querySelector('[data-image-text-overlay-frame]')!;
    const block = document.querySelector('[data-image-text-overlay-free-block]')!;
    const f = frameEl.getBoundingClientRect();
    const b = block.getBoundingClientRect();
    return {
      left: b.left - f.left,
      top: b.top - f.top,
      width: b.width,
      height: b.height,
      frameWidth: f.width,
      frameHeight: f.height,
    };
  });

const FREE_QUERY =
  'freeLayout=true&freeX=0&freeY=0&freeWidth=0.5&containerWidth=800&minHeight=24rem' +
  '&content=' + encodeURIComponent(
    '<h2>Free overlay</h2><p>Drag, resize, or use the keyboard.</p>',
  );

/** Drags from the handle center by the given pixel delta. */
const dragBy = async (
  page: Page,
  handle: Locator,
  dx: number,
  dy: number,
): Promise<void> => {
  const box = await handle.boundingBox();
  expect(box).not.toBeNull();
  const startX = box!.x + box!.width / 2;
  const startY = box!.y + box!.height / 2;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  // Intermediate moves must not fire onFreeLayoutChange.
  await page.mouse.move(startX + dx / 2, startY + dy / 2, { steps: 5 });
  await page.mouse.move(startX + dx, startY + dy, { steps: 5 });
  await page.mouse.up();
};

test.describe('ImageTextOverlay free positioning — rendering', () => {
  test('renders drag and resize handles only in editable free mode', async ({ page }) => {
    await openHarness(page, FREE_QUERY);
    await expect(dragHandle(page)).toBeVisible();
    await expect(resizeHandle(page, 'left')).toBeVisible();
    await expect(resizeHandle(page, 'right')).toBeVisible();
    await expect(freeBlock(page)).toHaveCount(1);

    // Read-only: same configured layout reproduced, no handles anywhere.
    await page.locator('[data-testid="toggle-editable"]').click();
    await expect(textToolbar(page)).toBeHidden();
    await expect(page.locator('[data-image-text-overlay-free-handle]')).toHaveCount(0);
    const geometry = await blockGeometry(page);
    expect(geometry.width / geometry.frameWidth).toBeCloseTo(0.5, 1);
    expect(geometry.left).toBeLessThanOrEqual(1);
  });

  test('keeps preset mode free of handles and free layout state', async ({ page }) => {
    await openHarness(page, 'containerWidth=800');
    await expect(page.locator('[data-image-text-overlay-free-block]')).toHaveCount(0);
    await expect(page.locator('[data-image-text-overlay-free-handle]')).toHaveCount(0);
    await expect(textToolbar(page)).toBeVisible();
  });

  test('renders from a seeded freeLayout config', async ({ page }) => {
    await openHarness(
      page,
      'freeLayout=true&freeX=1&freeY=1&freeWidth=0.6&containerWidth=800&minHeight=24rem',
    );
    const geometry = await blockGeometry(page);
    expect(geometry.width / geometry.frameWidth).toBeCloseTo(0.6, 1);
    // x = 1 pins the block to the right edge within pixel rounding.
    expect(geometry.frameWidth - (geometry.left + geometry.width)).toBeLessThanOrEqual(2);
    // y = 1 pins to the bottom edge (frame grows to content, travel ~ 0).
    expect(geometry.frameHeight - (geometry.top + geometry.height)).toBeLessThanOrEqual(2);
  });
});

test.describe('ImageTextOverlay free positioning — pointer interaction', () => {
  test('drags the block and commits once on release', async ({ page }) => {
    await openHarness(page, FREE_QUERY);

    const before = await blockGeometry(page);
    await dragBy(page, dragHandle(page), 200, 100);

    const after = await blockGeometry(page);
    // Real geometry moved by roughly the pointer travel, within frame bounds.
    expect(Math.abs(after.left - before.left - 200)).toBeLessThanOrEqual(4);
    expect(Math.abs(after.top - before.top - 100)).toBeLessThanOrEqual(4);
    expect(after.left).toBeGreaterThanOrEqual(-1);
    expect(after.top).toBeGreaterThanOrEqual(-1);

    const committed = await committedFreeLayout(page);
    expect(committed).not.toBeNull();
    expect(committed!.width).toBeCloseTo(0.5, 2);
    const travelX = before.frameWidth - after.width;
    expect(committed!.x).toBeCloseTo(after.left / travelX, 1);
    expect(await freeLayoutChangeCount(page)).toBe(1);
    // A completed drag never touches the rich-text callback.
    await expect(editorArea(page)).toContainText('Drag, resize, or use the keyboard.');
  });

  test('pointer cancellation restores the previous layout', async ({ page }) => {
    await openHarness(page, FREE_QUERY);
    const before = await blockGeometry(page);

    const handle = dragHandle(page);
    const box = (await handle.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 150, box.y + box.height / 2 + 80, { steps: 4 });
    // Browser cancels the pointer (e.g. OS gesture): the control reverts.
    await page.evaluate(() => {
      window.dispatchEvent(
        new PointerEvent('pointercancel', { bubbles: true, pointerId: 1 }),
      );
    });
    await page.mouse.up();

    const after = await blockGeometry(page);
    expect(Math.abs(after.left - before.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(after.top - before.top)).toBeLessThanOrEqual(1);
    expect(await freeLayoutChangeCount(page)).toBe(0);
  });

  test('Escape during a drag restores the previous layout', async ({ page }) => {
    await openHarness(page, FREE_QUERY);
    const before = await blockGeometry(page);

    const handle = dragHandle(page);
    const box = (await handle.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 120, box.y + box.height / 2, { steps: 4 });
    await page.keyboard.press('Escape');
    await page.mouse.up();

    const after = await blockGeometry(page);
    expect(Math.abs(after.left - before.left)).toBeLessThanOrEqual(1);
    expect(await freeLayoutChangeCount(page)).toBe(0);
  });

  test('grows from the right handle with the left edge anchored', async ({
    page,
  }) => {
    await openHarness(page, FREE_QUERY);
    const before = await blockGeometry(page);
    expect(before.width / before.frameWidth).toBeCloseTo(0.5, 2);

    await dragBy(page, resizeHandle(page, 'right'), 120, 0);
    const after = await blockGeometry(page);
    // Exact geometry: +120px of width, left edge untouched.
    expect(after.width).toBeCloseTo(before.width + 120, 0);
    expect(Math.abs(after.left - before.left)).toBeLessThanOrEqual(2);
    const committed = await committedFreeLayout(page);
    expect(committed!.width).toBeCloseTo(
      (before.width + 120) / after.frameWidth,
      2,
    );
    expect(committed!.x).toBeCloseTo(before.left / (after.frameWidth - after.width), 1);
  });

  test('shrinks from the right handle with the left edge anchored', async ({
    page,
  }) => {
    await openHarness(page, FREE_QUERY);
    const before = await blockGeometry(page);

    await dragBy(page, resizeHandle(page, 'right'), -100, 0);
    const after = await blockGeometry(page);
    expect(after.width).toBeCloseTo(before.width - 100, 0);
    expect(Math.abs(after.left - before.left)).toBeLessThanOrEqual(2);
  });

  test('grows from the left handle dragged LEFT with the right edge anchored', async ({
    page,
  }) => {
    // x = 0.25 leaves actual horizontal travel on the left of the block.
    await openHarness(page, FREE_QUERY.replace('freeX=0&', 'freeX=0.25&'));
    const before = await blockGeometry(page);
    expect(before.left).toBeGreaterThan(4);

    // Dragging the left handle LEFT (negative dx) grows the width.
    await dragBy(page, resizeHandle(page, 'left'), -100, 0);
    const after = await blockGeometry(page);
    expect(after.width).toBeCloseTo(before.width + 100, 0);
    const rightBefore = before.left + before.width;
    const rightAfter = after.left + after.width;
    expect(Math.abs(rightAfter - rightBefore)).toBeLessThanOrEqual(4);
  });

  test('shrinks from the left handle dragged RIGHT with the right edge anchored', async ({
    page,
  }) => {
    await openHarness(page, FREE_QUERY);
    const before = await blockGeometry(page);

    // Dragging the left handle RIGHT (positive dx) shrinks the width.
    await dragBy(page, resizeHandle(page, 'left'), 100, 0);
    const after = await blockGeometry(page);
    expect(after.width).toBeCloseTo(before.width - 100, 0);
    const rightBefore = before.left + before.width;
    const rightAfter = after.left + after.width;
    expect(Math.abs(rightAfter - rightBefore)).toBeLessThanOrEqual(4);
    const committed = await committedFreeLayout(page);
    expect(committed!.width).toBeCloseTo(
      (before.width - 100) / after.frameWidth,
      2,
    );
  });

  test('boundary constraints prevent content overflow', async ({ page }) => {
    await openHarness(page, FREE_QUERY);

    // Drag far beyond every edge in both directions.
    await dragBy(page, dragHandle(page), -3000, -3000);
    let geometry = await blockGeometry(page);
    expect(geometry.left).toBeGreaterThanOrEqual(-1);
    expect(geometry.top).toBeGreaterThanOrEqual(-1);

    await dragBy(page, dragHandle(page), 6000, 3000);
    geometry = await blockGeometry(page);
    expect(geometry.left + geometry.width).toBeLessThanOrEqual(geometry.frameWidth + 1);
    expect(geometry.top + geometry.height).toBeLessThanOrEqual(geometry.frameHeight + 1);

    // Restore a known, comfortably in-frame starting position — at the edge
    // the resize handles can end up flush with (or beyond) the viewport and
    // would not receive the pointer at all.
    await page.locator('[data-testid="reset-free-layout"]').click();
    geometry = await blockGeometry(page);
    expect(geometry.left).toBeCloseTo(0);
    expect(geometry.width).toBeCloseTo(0.5 * geometry.frameWidth, 0);

    // Resize far beyond both limits: the edge-based ceilings hold. From the
    // default position L = 0 → the right ceiling is 1 − L = 1 only at the
    // far right; with L = 0 the block may still grow to the full frame.
    // Grow the right handle first: full-frame width, left edge anchored.
    await dragBy(page, resizeHandle(page, 'right'), 5000, 0);
    geometry = await blockGeometry(page);
    expect(geometry.width).toBeCloseTo(geometry.frameWidth, 0);
    expect(geometry.left).toBeCloseTo(0, 0);

    // Shrink back from the left handle to the pointer floor.
    await dragBy(page, resizeHandle(page, 'left'), 5000, 0);
    geometry = await blockGeometry(page);
    // Shrunk to the pointer floor: max(24px, 10% of the frame).
    const minWidthPx = Math.max(24, 0.1 * geometry.frameWidth);
    expect(geometry.width).toBeCloseTo(minWidthPx, 0);
    expect(geometry.left).toBeLessThanOrEqual(geometry.frameWidth);
    expect(geometry.left + geometry.width).toBeLessThanOrEqual(
      geometry.frameWidth + 1,
    );

    // No horizontal scrolling was introduced at any point.
    const overflow = await page.evaluate(() => {
      const frameEl = document.querySelector('[data-image-text-overlay-frame]')!;
      const root = document.querySelector('[data-image-text-overlay-root]')!;
      return {
        frame: frameEl.scrollWidth - frameEl.clientWidth,
        root: root.scrollWidth - root.clientWidth,
      };
    });
    expect(overflow.frame).toBeLessThanOrEqual(1);
    expect(overflow.root).toBeLessThanOrEqual(1);
  });
});

test.describe('ImageTextOverlay free positioning — keyboard', () => {
  test('nudges with arrow keys and commits with Enter', async ({ page }) => {
    await openHarness(page, FREE_QUERY);
    const handle = dragHandle(page);
    await handle.focus();
    await expect(handle).toBeFocused();
    const before = await blockGeometry(page);

    for (let i = 0; i < 10; i += 1) await page.keyboard.press('ArrowRight');
    const nudged = await blockGeometry(page);
    // 10 × 0.5% of horizontal travel — transient, not yet committed.
    const travelX = before.frameWidth - before.width;
    expect(nudged.left).toBeGreaterThan(before.left);
    expect(nudged.left - before.left).toBeCloseTo(0.05 * travelX, 0);
    expect(await freeLayoutChangeCount(page)).toBe(0);

    await page.keyboard.press('Enter');
    const committed = await committedFreeLayout(page);
    expect(committed).not.toBeNull();
    expect(committed!.x).toBeCloseTo(0.05, 2);
    expect(await freeLayoutChangeCount(page)).toBe(1);
  });

  test('Escape reverts keyboard nudges', async ({ page }) => {
    await openHarness(page, FREE_QUERY);
    const handle = dragHandle(page);
    const before = await blockGeometry(page);

    await handle.focus();
    for (let i = 0; i < 5; i += 1) await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Escape');

    const after = await blockGeometry(page);
    expect(Math.abs(after.left - before.left)).toBeLessThanOrEqual(1);
    expect(await freeLayoutChangeCount(page)).toBe(0);
  });

  test('Page keys step coarsely and are bounded', async ({ page }) => {
    await openHarness(page, FREE_QUERY);
    const handle = dragHandle(page);
    await handle.focus();
    for (let i = 0; i < 40; i += 1) await page.keyboard.press('PageUp');
    const geometry = await blockGeometry(page);
    const travelX = geometry.frameWidth - geometry.width;
    // 40 × 5% clamps at the right edge, never beyond it.
    expect(geometry.left).toBeCloseTo(travelX, 0);
    await page.keyboard.press('Enter');
    const committed = await committedFreeLayout(page);
    expect(committed!.x).toBe(1);
  });

  test('the right resize handle steps exactly 0.5% per arrow press', async ({
    page,
  }) => {
    await openHarness(page, FREE_QUERY);
    const before = await blockGeometry(page);
    const handle = resizeHandle(page, 'right');
    await handle.focus();

    // 10 × ArrowRight → width 0.5 → 0.55, x untouched (0.5 + 10 × 0.005).
    for (let i = 0; i < 10; i += 1) await page.keyboard.press('ArrowRight');
    const after = await blockGeometry(page);
    expect(after.width / after.frameWidth).toBeCloseTo(0.55, 2);
    // The grabbed edge is the right one; the left (anchored) edge stays.
    expect(Math.abs(after.left - before.left)).toBeLessThanOrEqual(2);
    expect(await freeLayoutChangeCount(page)).toBe(0);

    await page.keyboard.press('Enter');
    const committed = await committedFreeLayout(page);
    expect(committed!.width).toBeCloseTo(0.55, 2);
    expect(committed!.x).toBeCloseTo(0, 2);
  });

  test('the left resize handle mirrors: ArrowLeft grows, ArrowRight shrinks', async ({
    page,
  }) => {
    await openHarness(page, FREE_QUERY);
    const handle = resizeHandle(page, 'left');
    await handle.focus();

    await page.keyboard.press('ArrowLeft');
    let after = await blockGeometry(page);
    // Growing is a no-op while pinned at the left boundary (L = 0 →
    // max width = R = 0.5): the block cannot grow past the frame.
    expect(after.width / after.frameWidth).toBeCloseTo(0.5, 2);

    await page.keyboard.press('ArrowRight');
    after = await blockGeometry(page);
    expect(after.width / after.frameWidth).toBeCloseTo(0.495, 2);
    expect(await freeLayoutChangeCount(page)).toBe(0);
  });

  test('Page keys on the resize handle step 5% and hit the normalized floor', async ({
    page,
  }) => {
    await openHarness(page, FREE_QUERY);
    const handle = resizeHandle(page, 'right');
    await handle.focus();

    await page.keyboard.press('PageDown');
    let after = await blockGeometry(page);
    expect(after.width / after.frameWidth).toBeCloseTo(0.45, 2);

    // 40 × PageDown (−5% each) clamps at the 10% minimum width, never below.
    for (let i = 0; i < 40; i += 1) await page.keyboard.press('PageDown');
    after = await blockGeometry(page);
    expect(after.width / after.frameWidth).toBeCloseTo(0.1, 2);

    await page.keyboard.press('Enter');
    const committed = await committedFreeLayout(page);
    expect(committed!.width).toBeCloseTo(0.1, 2);
  });

  test('keyboard resizing clamps at boundary maxima, never the full frame', async ({
    page,
  }) => {
    // Off-center block: freeX=0.5 → L = 0.25 of the frame.
    await openHarness(page, 'freeLayout=true&freeX=0.5&freeY=0&freeWidth=0.5&containerWidth=800&minHeight=24rem');
    const handle = resizeHandle(page, 'right');
    await handle.focus();

    // 40 × PageUp (+5% each) would ask for width 1 — it must stop at the
    // frame boundary 1 − L = 0.75 with the left edge untouched.
    for (let i = 0; i < 40; i += 1) await page.keyboard.press('PageUp');
    const grown = await blockGeometry(page);
    expect(grown.width / grown.frameWidth).toBeCloseTo(0.75, 2);
    // The left edge is still exactly 200px from the frame edge.
    expect(grown.left).toBeCloseTo(0.25 * grown.frameWidth, 0);

    await page.keyboard.press('Enter');
    const committed = await committedFreeLayout(page);
    expect(committed!.width).toBeCloseTo(0.75, 2);
  });

  test('a click without movement never changes the configuration', async ({
    page,
  }) => {
    await openHarness(page, FREE_QUERY);
    const before = await committedFreeLayout(page);
    const box = (await dragHandle(page).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.up();

    expect(await freeLayoutChangeCount(page)).toBe(0);
    const after = await committedFreeLayout(page);
    expect(after).toEqual(before);
    const geometry = await blockGeometry(page);
    expect(geometry.width / geometry.frameWidth).toBeCloseTo(0.5, 2);
  });
});

test.describe('ImageTextOverlay free positioning — touch', () => {
  test.use({ hasTouch: true });

  test('keeps the handles discoverable and usable on a 280px container', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 680, height: 900 });
    await openHarness(
      page,
      'freeLayout=true&freeX=0.25&freeY=0&freeWidth=0.5&containerWidth=280&minHeight=24rem' +
        '&content=' +
        encodeURIComponent('<h3>Narrow</h3><p>Touch resize.</p>'),
    );
    const geometry = await blockGeometry(page);
    expect(geometry.frameWidth).toBe(280);

    // Discoverable: all three handles are visible, fully opaque at rest
    // (touch has no hover), with real tappable size.
    for (const side of ['drag', 'resize-left', 'resize-right'] as const) {
      const handle = page.locator(
        `[data-image-text-overlay-free-handle="${side}"]`,
      );
      await expect(handle).toBeVisible();
      const box = (await handle.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(24);
      expect(box.height).toBeGreaterThanOrEqual(24);
      const opacity = await handle.evaluate((node) =>
        Number.parseFloat(window.getComputedStyle(node).opacity),
      );
      expect(opacity).toBeCloseTo(1, 2);
    }

    // Usable at narrow widths: the block center still delivers clicks to the
    // rich-text editor — the handles hug the edges without blocking editing.
    const beforeEdit = await blockGeometry(page);
    const block = await freeBlock(page).boundingBox();
    await page.mouse.click(
      block!.x + block!.width / 2,
      block!.y + block!.height / 2,
    );
    await expect(editorArea(page)).toBeFocused();
    await page.keyboard.type(' edited', { delay: 5 });
    await expect(editorArea(page)).toContainText('edited');
    // The click was a plain editor click, never a layout interaction.
    const afterEdit = await blockGeometry(page);
    expect(Math.abs(afterEdit.width - beforeEdit.width)).toBeLessThanOrEqual(1);
    expect(await freeLayoutChangeCount(page)).toBe(0);

    // Usable: a touch drag on the resize handle resizes, anchored at the
    // left edge, and commits exactly once.
    const before = await blockGeometry(page);
    const leftEdge = before.left + before.width;
    const handle = resizeHandle(page, 'right');
    const box = (await handle.boundingBox())!;
    const startX = box.x + box.width / 2;
    const startY = box.y + box.height / 2;

    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: startX, y: startY, id: 1 }],
    });
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: startX + 30, y: startY, id: 1 }],
    });
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: startX + 60, y: startY, id: 1 }],
    });
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });
    await cdp.detach();

    const after = await blockGeometry(page);
    expect(after.width).toBeCloseTo(before.width + 60, -1);
    expect(Math.abs((after.left + after.width) - leftEdge - 60)).toBeLessThanOrEqual(6);
    expect(Math.abs(after.left - before.left)).toBeLessThanOrEqual(2);
    expect(await freeLayoutChangeCount(page)).toBe(1);
  });

  test('keeps the resize handles usable at the minimum content width (280px)', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 680, height: 900 });
    // x = 0.25 keeps the left (shrinking) handle inside the viewport.
    await openHarness(
      page,
      'freeLayout=true&freeX=0.25&freeY=0&freeWidth=0.5&containerWidth=280&minHeight=24rem' +
        '&content=' +
        encodeURIComponent('<h3>Narrow</h3><p>Minimum-width resize.</p>'),
    );

    // Pointer resize all the way down to the floor: max(24px, 10% of 280)
    // = 28px — the actual minimum content width.
    const left = resizeHandle(page, 'left');
    await dragBy(page, left, 1000, 0);
    const atFloor = await blockGeometry(page);
    expect(atFloor.frameWidth).toBe(280);
    expect(atFloor.width).toBeCloseTo(28, 0);

    // The handles are fully inside the frame and keep real (24px) hit
    // areas at the floor width; a user gesture anywhere on them reaches a
    // resize handle (the two overlap at 28px, so hit-testing verifies
    // reachability of the family, plus the working touch drag below).
    const hit = await page.evaluate(() => {
      const frameEl = document.querySelector('[data-image-text-overlay-frame]')!;
      const f = frameEl.getBoundingClientRect();
      const leftEl = document.querySelector(
        '[data-image-text-overlay-free-handle="resize-left"]',
      )!;
      const rightEl = document.querySelector(
        '[data-image-text-overlay-free-handle="resize-right"]',
      )!;
      const reach = (el: Element): boolean => {
        const r = el.getBoundingClientRect();
        // A point on the handle that is not covered by the sibling: each
        // handle spans 24px, and at 28px only the outer 4px strip of the
        // lower one is exclusive — probe the element's own edge instead of
        // the shared center.
        const probeX = r.x + Math.min(2, r.width - 1);
        const top = document.elementFromPoint(probeX, r.y + r.height / 2);
        return top === el || el.contains(top ?? null);
      };
      return {
        insideViewport:
          leftEl.getBoundingClientRect().left >= f.left - 1 &&
          rightEl.getBoundingClientRect().right <= f.right + 1,
        leftWidth: leftEl.getBoundingClientRect().width,
        rightWidth: rightEl.getBoundingClientRect().width,
        leftReach: reach(leftEl),
        rightReach: reach(rightEl),
      };
    });
    expect(hit.insideViewport).toBe(true);
    expect(hit.leftWidth).toBeGreaterThanOrEqual(24);
    expect(hit.rightWidth).toBeGreaterThanOrEqual(24);
    expect(hit.leftReach).toBe(true);
    expect(hit.rightReach).toBe(true);

    // And still usable: touch-dragging the right handle grows the block
    // from the floor and commits exactly one more change.
    const changeCountBefore = await freeLayoutChangeCount(page);
    const handleBox = (await resizeHandle(page, 'right').boundingBox())!;
    const startX = handleBox.x + handleBox.width / 2;
    const startY = handleBox.y + handleBox.height / 2;
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: startX, y: startY, id: 1 }],
    });
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: startX + 40, y: startY, id: 1 }],
    });
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });
    await cdp.detach();

    const grown = await blockGeometry(page);
    expect(grown.width).toBeCloseTo(28 + 40, -1);
    expect(Math.abs(grown.left - atFloor.left)).toBeLessThanOrEqual(2); // left edge anchored.
    expect(await freeLayoutChangeCount(page)).toBe(changeCountBefore + 1);
  });

  test('drags the block with touch input', async ({ page }) => {
    await openHarness(page, FREE_QUERY);
    const before = await blockGeometry(page);
    const handle = dragHandle(page);
    const box = (await handle.boundingBox())!;
    const startX = box.x + box.width / 2;
    const startY = box.y + box.height / 2;

    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: startX, y: startY, id: 1 }],
    });
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: startX + 100, y: startY + 60, id: 1 }],
    });
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: startX + 160, y: startY + 90, id: 1 }],
    });
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });
    await cdp.detach();

    const after = await blockGeometry(page);
    expect(Math.abs(after.left - before.left - 160)).toBeLessThanOrEqual(6);
    expect(Math.abs(after.top - before.top - 90)).toBeLessThanOrEqual(6);
    expect(await freeLayoutChangeCount(page)).toBe(1);
  });
});

test.describe('ImageTextOverlay free positioning — configuration ownership', () => {
  test('external configuration restores the layout (persistence simulation)', async ({
    page,
  }) => {
    await openHarness(page, FREE_QUERY);

    // Consumer-driven change through the control's own callback.
    await dragBy(page, dragHandle(page), 180, 0);
    const dragged = await committedFreeLayout(page);
    expect(dragged).not.toBeNull();

    // Persisted value re-applied externally reproduces the layout exactly.
    await page.locator('[data-testid="apply-free-layout"]').click();
    const externallyApplied = await committedFreeLayout(page);
    expect(externallyApplied!.width).toBeCloseTo(0.4, 2);

    await page.locator('[data-testid="reset-free-layout"]').click();
    const geometry = await blockGeometry(page);
    expect(geometry.width / geometry.frameWidth).toBeCloseTo(0.5, 1);
    expect(geometry.left).toBeLessThanOrEqual(1);
  });

  test('layout interactions never trigger the rich-text onChange', async ({
    page,
  }) => {
    await openHarness(page, FREE_QUERY);
    const changeCountBefore = await page
      .locator('[data-testid="change-count"]')
      .evaluate((node) => Number(node.textContent ?? '0'));

    await dragBy(page, dragHandle(page), 120, 60);
    await dragBy(page, resizeHandle(page, 'right'), -80, 0);
    await dragHandle(page).focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');

    const changeCountAfter = await page
      .locator('[data-testid="change-count"]')
      .evaluate((node) => Number(node.textContent ?? '0'));
    expect(changeCountAfter).toBe(changeCountBefore);
    expect(await serializedHtml(page)).toContain('Drag, resize, or use the keyboard.');
  });

  test('keeps the editor instance across drags, resizes and mode changes', async ({
    page,
  }) => {
    await openHarness(page, FREE_QUERY);
    const handleNode = await editorArea(page).elementHandle();

    // Type into the editor so there is real editing state to preserve.
    await editorArea(page).click();
    await page.keyboard.press('End');
    await page.keyboard.type(' typed', { delay: 5 });
    await expect(editorArea(page)).toContainText('typed');

    await dragBy(page, dragHandle(page), 140, 0);
    await dragBy(page, resizeHandle(page, 'right'), -60, 0);

    await page.locator('[data-testid="toggle-editable"]').click();
    await page.locator('[data-testid="toggle-editable"]').click();

    const sameEditor = await page.evaluate(
      (node) => {
        const current = document.querySelector('.ProseMirror');
        return Boolean(current) && current!.isSameNode(node as Element);
      },
      handleNode,
    );
    expect(sameEditor).toBe(true);
    await expect(editorArea(page)).toContainText('typed');
  });
});

test.describe('ImageTextOverlay free positioning — mode transitions', () => {
  const TRANSITION_QUERY =
    'freeLayout=preset&freeX=0.2&freeY=1&freeWidth=0.5&containerWidth=800&minHeight=30rem' +
    '&content=' +
    encodeURIComponent('<p>Short content for vertical travel.</p>');

  test('enters free mode after mount with correct measured geometry', async ({
    page,
  }) => {
    await openHarness(page, TRANSITION_QUERY);
    // Mounts in preset mode: no free block, no handles.
    await expect(freeBlock(page)).toHaveCount(0);
    await expect(page.locator('[data-image-text-overlay-free-handle]')).toHaveCount(0);

    await page.locator('[data-testid="toggle-free-mode"]').click();
    await expect(freeBlock(page)).toHaveCount(1);
    await expect(dragHandle(page)).toBeVisible();

    const geometry = await blockGeometry(page);
    // The seeded configuration is reproduced immediately after mounting in
    // free mode — content measurement (ResizeObserver lifecycle) worked even
    // though the block only appeared after mount.
    expect(geometry.width / geometry.frameWidth).toBeCloseTo(0.5, 1);
    // x = 0.2 of horizontal travel; y = 1 puts the block on the bottom edge.
    const travelX = geometry.frameWidth - geometry.width;
    expect(Math.abs(geometry.left - 0.2 * travelX)).toBeLessThanOrEqual(2);
    expect(
      geometry.frameHeight - (geometry.top + geometry.height),
    ).toBeLessThanOrEqual(2);
    // Merely switching modes never fires onFreeLayoutChange.
    expect(await freeLayoutChangeCount(page)).toBe(0);
  });

  test('free → preset → free preserves the layout, measurement and editor', async ({
    page,
  }) => {
    await openHarness(
      page,
      TRANSITION_QUERY.replace('freeLayout=preset', 'freeLayout=true'),
    );
    const handleNode = await editorArea(page).elementHandle();
    const before = await blockGeometry(page);

    // Free → preset: handles disappear, preset placement renders, layout
    // state is untouched.
    await page.locator('[data-testid="toggle-free-mode"]').click();
    await expect(freeBlock(page)).toHaveCount(0);
    await expect(textToolbar(page)).toBeVisible();

    // Preset → free again: the previous committed layout is reproduced with
    // correct measurement — no remount of the TipTap editor.
    await page.locator('[data-testid="toggle-free-mode"]').click();
    await expect(freeBlock(page)).toHaveCount(1);
    const after = await blockGeometry(page);
    expect(after.width).toBeCloseTo(before.width, 0);
    expect(Math.abs(after.top - before.top)).toBeLessThanOrEqual(2);
    expect(await freeLayoutChangeCount(page)).toBe(0);

    const sameEditor = await page.evaluate(
      (node) => {
        const current = document.querySelector('.ProseMirror');
        return Boolean(current) && current!.isSameNode(node as Element);
      },
      handleNode,
    );
    expect(sameEditor).toBe(true);
  });

  test('re-measures vertical travel when content height changes', async ({
    page,
  }) => {
    await openHarness(
      page,
      'freeLayout=true&freeX=0.5&freeY=1&freeWidth=0.5&containerWidth=800&minHeight=30rem' +
        '&content=' +
        encodeURIComponent('<p>One line.</p>'),
    );
    // Short content: y = 1 sinks the block to the bottom of the tall frame.
    const before = await blockGeometry(page);
    const beforeTravel = before.frameHeight - before.height;
    expect(beforeTravel).toBeGreaterThan(40);
    expect(
      before.frameHeight - (before.top + before.height),
    ).toBeLessThanOrEqual(2);

    // Grow the content: the frame must not clip and the block stays inside.
    await editorArea(page).click();
    for (let i = 0; i < 8; i += 1) {
      await page.keyboard.press('Enter');
      await page.keyboard.type('taller', { delay: 2 });
    }
    await expect(editorArea(page)).toContainText('taller');
    const after = await blockGeometry(page);
    expect(after.height).toBeGreaterThan(before.height);
    expect(
      after.top + after.height - after.frameHeight,
    ).toBeLessThanOrEqual(2);
    expect(after.left).toBeGreaterThanOrEqual(-1);
    // Content growth never mutates the persisted layout.
    expect(await freeLayoutChangeCount(page)).toBe(0);
  });
});

test.describe('ImageTextOverlay free positioning — responsive', () => {
  const widths = [280, 320, 390, 768, 1024, 1440];

  for (const width of widths) {
    test(`preserves relative layout and clips nothing from ${width}px`, async ({
      page,
    }) => {
      // Pin the harness container to a real width (>= 280px) independent of
      // the shell layout; the viewport keeps room for the shell chrome.
      await page.setViewportSize({ width: width + 400, height: 900 });
      await openHarness(
        page,
        `freeLayout=true&freeX=0.5&freeY=1&freeWidth=0.6&containerWidth=${width}&minHeight=24rem` +
          '&content=' +
          encodeURIComponent(
            '<h3>Responsive free layout</h3><p>Text that must wrap without clipping.</p><p>averyveryverylongunbrakentokenextremelylongindeedthatcannotfitsmile</p>',
          ),
      );
      const geometry = await blockGeometry(page);
      expect(geometry.frameWidth).toBe(width);

      // width maps proportionally onto the real frame.
      expect(geometry.width / geometry.frameWidth).toBeGreaterThan(0.55);
      expect(geometry.width / geometry.frameWidth).toBeLessThanOrEqual(1.001);

      // No horizontal overflow anywhere and no clipping of the editor.
      const metrics = await page.evaluate(() => {
        const frameEl = document.querySelector('[data-image-text-overlay-frame]')!;
        const block = document.querySelector('[data-image-text-overlay-free-block]')!;
        const editor = document.querySelector('.ProseMirror')!;
        const f = frameEl.getBoundingClientRect();
        const b = block.getBoundingClientRect();
        return {
          frameOverflow: frameEl.scrollWidth - frameEl.clientWidth,
          blockWithinFrame:
            b.left >= f.left - 1 && b.right <= f.right + 1,
          editorScrollInside: editor.scrollWidth <= editor.clientWidth + 1,
        };
      });
      expect(metrics.frameOverflow).toBeLessThanOrEqual(1);
      expect(metrics.blockWithinFrame).toBe(true);
      expect(metrics.editorScrollInside).toBe(true);

      // Container resizing never fires onFreeLayoutChange (persisted values
      // are untouched by mere resizes).
      expect(await freeLayoutChangeCount(page)).toBe(0);
    });
  }

  test('preserves the normalized layout across a live container resize', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1400, height: 900 });
    await openHarness(page, FREE_QUERY);

    const wide = await blockGeometry(page);
    await page.evaluate(() => {
      const viewport = document.querySelector('[data-testid="harness-viewport"]') as HTMLElement;
      viewport.style.width = '500px';
    });
    await page.waitForTimeout(300);
    const narrow = await blockGeometry(page);

    // The relative horizontal placement is preserved: the block stays at the
    // same proportional distance from the frame edges.
    const wideRatioLeft = wide.left / (wide.frameWidth - wide.width);
    const narrowRatioLeft = narrow.left / (narrow.frameWidth - narrow.width);
    expect(Math.abs(narrowRatioLeft - wideRatioLeft)).toBeLessThan(0.05);
    // And the frame width actually changed — real reflow, not a no-op.
    expect(Math.abs(narrow.frameWidth - wide.frameWidth)).toBeGreaterThan(100);
    // No committed change is fired by the resize itself.
    expect(await freeLayoutChangeCount(page)).toBe(0);
  });
});