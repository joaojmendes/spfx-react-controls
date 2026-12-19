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

  test('resizes from both edges, anchoring the opposite side', async ({ page }) => {
    await openHarness(page, FREE_QUERY);
    const before = await blockGeometry(page);

    // Grow from the right edge: the left edge must not move.
    await dragBy(page, resizeHandle(page, 'right'), 120, 0);
    const afterRight = await blockGeometry(page);
    expect(afterRight.width).toBeCloseTo(before.width + 120, 0);
    expect(Math.abs(afterRight.left - before.left)).toBeLessThanOrEqual(2);
    const committed = await committedFreeLayout(page);
    expect(committed!.width).toBeCloseTo(afterRight.width / afterRight.frameWidth, 1);

    // Shrink from the left edge: the right edge must not move.
    const beforeLeft = await blockGeometry(page);
    await dragBy(page, resizeHandle(page, 'left'), -100, 0);
    const afterLeft = await blockGeometry(page);
    const rightBefore = beforeLeft.left + beforeLeft.width;
    const rightAfter = afterLeft.left + afterLeft.width;
    expect(Math.abs(rightAfter - rightBefore)).toBeLessThanOrEqual(4);
    expect(afterLeft.width).toBeCloseTo(beforeLeft.width - 100, 0);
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

    // Resize far beyond both limits.
    await dragBy(page, resizeHandle(page, 'right'), 5000, 0);
    geometry = await blockGeometry(page);
    expect(geometry.width).toBeLessThanOrEqual(geometry.frameWidth + 1);

    await dragBy(page, resizeHandle(page, 'left'), -5000, 0);
    geometry = await blockGeometry(page);
    expect(geometry.width).toBeGreaterThan(8); // minimum grabbable width
    expect(geometry.left).toBeGreaterThanOrEqual(-1);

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

  test('resize handles respond to arrow keys', async ({ page }) => {
    await openHarness(page, FREE_QUERY);
    const before = await blockGeometry(page);
    const handle = resizeHandle(page, 'right');
    await handle.focus();
    for (let i = 0; i < 10; i += 1) await page.keyboard.press('ArrowRight');
    const after = await blockGeometry(page);
    expect(after.width).toBeGreaterThan(before.width);
  });
});

test.describe('ImageTextOverlay free positioning — touch', () => {
  test.use({ hasTouch: true });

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