import { expect, test, type Locator, type Page } from '@playwright/test';

const ROUTE = '/#/__e2e__/image-text-overlay';

const harnessUrl = (query = ''): string =>
  `${ROUTE}${query ? `?${query}` : ''}`;

const frame = (page: Page): Locator =>
  page.locator('[data-image-text-overlay-frame]').first();
const surface = (page: Page): Locator =>
  page.locator('[data-text-control-appearance="overlay"]').first();
const editorArea = (page: Page): Locator =>
  page.locator('.ProseMirror').first();
const textToolbar = (page: Page): Locator =>
  page.locator('[aria-label="Text formatting"]').first();
const serializedHtml = async (page: Page): Promise<string> =>
  page
    .locator('[data-testid="serialized-html"]')
    .evaluate((node) => node.textContent ?? '');

async function openHarness(page: Page, query = ''): Promise<void> {
  await page.goto(harnessUrl(query), { waitUntil: 'domcontentloaded' });
  await editorArea(page).waitFor({ state: 'visible', timeout: 30000 });
  await expect(page.locator('[data-testid="image-text-overlay-e2e-page"]')).toBeVisible();
}

/**
 * Hash-only navigations keep the harness mounted, so the control's
 * ResizeObserver resolves widths asynchronously. Polls the predicate until
 * satisfied to remove measurement races from geometry assertions.
 */
const waitForRatio = async (
  page: Page,
  predicate: (ratio: number) => boolean,
  timeout = 10000,
): Promise<number> => {
  const deadline = Date.now() + timeout;
  let last = Number.NaN;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    last = await page.evaluate(() => {
      const frame = document.querySelector('[data-image-text-overlay-frame]')!;
      const layer = document.querySelector('[data-image-text-overlay-content-layer]')!;
      return layer.clientWidth / frame.clientWidth;
    });
    if (predicate(last) || Date.now() > deadline) return last;
    await page.waitForTimeout(100);
  }
};

const computedStyle = async (
  locator: Locator,
  property: string,
): Promise<string> =>
  locator.evaluate((element, prop) =>
    getComputedStyle(element).getPropertyValue(prop), property);

test.describe('ImageTextOverlay layout composition', () => {
  test('renders the main toolbar above the image frame in normal flow', async ({ page }) => {
    await openHarness(page);

    await expect(textToolbar(page)).toBeVisible();
    const toolbarBox = await textToolbar(page).boundingBox();
    const frameBox = await frame(page).boundingBox();
    expect(toolbarBox).not.toBeNull();
    expect(frameBox).not.toBeNull();
    // Toolbar sits above the frame (normal flow, not floating over it).
    expect(toolbarBox!.y + toolbarBox!.height).toBeLessThanOrEqual(frameBox!.y + 1);
    const position = await computedStyle(page.locator('[aria-label="Text formatting"]').first(), 'position');
    expect(['relative', 'static']).toContain(position);
  });

  test('keeps content placement stable when the toolbar toggles', async ({ page }) => {
    await openHarness(page);

    const frameBefore = await frame(page).boundingBox();
    const widthBefore = await frame(page).evaluate((el) => el.clientWidth);

    await page.locator('[data-testid="toggle-editable"]').click();
    await expect(textToolbar(page)).toBeHidden();
    const frameAfterHide = await frame(page).boundingBox();
    expect(frameAfterHide!.width).toBeCloseTo(frameBefore!.width, 0);

    await page.locator('[data-testid="toggle-editable"]').click();
    await expect(textToolbar(page)).toBeVisible();
    const widthReshown = await frame(page).evaluate((el) => el.clientWidth);
    expect(widthReshown).toBe(widthBefore);
  });
});

test.describe('ImageTextOverlay edit / read-only parity', () => {
  test('preserves the editor and document across mode changes', async ({ page }) => {
    await openHarness(page);

    await editorArea(page).click();
    await page.keyboard.press('End');
    await page.keyboard.type(' edited live', { delay: 5 });
    await expect
      .poll(async () => (await serializedHtml(page)).includes('edited live'))
      .toBe(true);

    const editorNodeHandle = await editorArea(page).elementHandle();

    // Read-only: toolbar disappears, content (and editor DOM) is preserved.
    await page.locator('[data-testid="toggle-editable"]').click();
    await expect(textToolbar(page)).toBeHidden();
    await expect(editorArea(page)).toContainText('edited live');
    const sameEditorInReadOnly = await page.evaluate(
      (handle) => {
        const current = document.querySelector('.ProseMirror');
        return Boolean(current) && current!.isSameNode(((handle as Element)));
      },
      editorNodeHandle,
    );
    expect(sameEditorInReadOnly).toBe(true);

    // Back to editable: same editor instance, content unchanged.
    await page.locator('[data-testid="toggle-editable"]').click();
    await expect(textToolbar(page)).toBeVisible();
    await expect(editorArea(page)).toContainText('edited live');
  });

  test('renders read-only content from the start', async ({ page }) => {
    await openHarness(page, 'editable=false');
    await expect(textToolbar(page)).toBeHidden();
    await expect(editorArea(page)).toContainText('Overlay paragraph');
  });
});

test.describe('ImageTextOverlay controlled value', () => {
  test('synchronizes external values into the editor', async ({ page }) => {
    await openHarness(page, 'controlled=true');

    await expect(editorArea(page)).toContainText('Overlay heading');
    await page.locator('[data-testid="set-external-value"]').click();
    await expect(editorArea(page)).toContainText('Externally controlled overlay value');
    await expect
      .poll(async () => (await serializedHtml(page)).includes('Externally controlled'))
      .toBe(true);
  });
});

test.describe('ImageTextOverlay surfaces', () => {
  test('supports transparent, solid, and alpha content backgrounds', async ({ page }) => {
    await openHarness(page, 'contentBackground=transparent');
    expect(await computedStyle(surface(page), 'background-color')).toBe('rgba(0, 0, 0, 0)');

    await openHarness(page, 'contentBackground=%23123456');
    expect(await computedStyle(surface(page), 'background-color')).toBe('rgb(18, 52, 86)');

    await openHarness(page, 'contentBackground=rgba(0, 0, 0, 0.35)');
    expect(await computedStyle(surface(page), 'background-color')).toBe('rgba(0, 0, 0, 0.35)');
  });

  test('paints one dedicated scrim layer combining any CSS color with layer opacity', async ({ page }) => {
    await openHarness(page, 'scrimOpacity=0.5');
    // Default scrimColor (#000000) with no alpha syntax.
    const scrim = page.locator('[data-image-text-overlay-scrim]');
    await expect(scrim).toHaveCount(1);
    expect(await computedStyle(scrim, 'background-color')).toBe('rgb(0, 0, 0)');
    expect(await computedStyle(scrim, 'opacity')).toBe('0.5');
    expect(await computedStyle(scrim, 'pointer-events')).toBe('none');

    // Named colors pass through untouched; the browser composites them.
    await openHarness(page, 'scrimColor=navy&scrimOpacity=0.5');
    expect(await computedStyle(scrim, 'background-color')).toBe('rgb(0, 0, 128)');
    expect(await computedStyle(scrim, 'opacity')).toBe('0.5');

    // Alpha colors combine naturally with the layer opacity (no parsing).
    await openHarness(page, 'scrimColor=rgba%2817%2C 34%2C 51%2C 0.5%29&scrimOpacity=0.5');
    expect(await computedStyle(scrim, 'background-color')).toBe('rgba(17, 34, 51, 0.5)');
    expect(await computedStyle(scrim, 'opacity')).toBe('0.5');

    // The scrim is never suppressed for matching contentBackground.
    await openHarness(page, 'scrimColor=%23123456&scrimOpacity=0.6&contentBackground=%23123456');
    await expect(scrim).toHaveCount(1);
    expect(await computedStyle(scrim, 'background-color')).toBe('rgb(18, 52, 86)');
    expect(await computedStyle(scrim, 'opacity')).toBe('0.6');
  });

  test('defaults overlay text to white and honors contentColor', async ({ page }) => {
    await openHarness(page);
    expect(await computedStyle(surface(page), 'color')).toBe('rgb(255, 255, 255)');

    await openHarness(page, 'contentColor=%23ffd166');
    expect(await computedStyle(surface(page), 'color')).toBe('rgb(255, 209, 102)');
  });

  test('forwards image opacity independently of the scrim', async ({ page }) => {
    await openHarness(page, 'imageOpacity=0.4&scrimOpacity=0.5');
    const imgOpacity = await computedStyle(
      page.locator('[data-image-text-overlay-image-layer] img').first(),
      'opacity',
    );
    expect(imgOpacity).toBe('0.4');
  });
});

test.describe('ImageTextOverlay positions', () => {
  const expectations: Array<{ position: string; justify: string; align: string }> = [
    { position: 'top-left', justify: 'flex-start', align: 'flex-start' },
    { position: 'top-center', justify: 'flex-start', align: 'center' },
    { position: 'top-right', justify: 'flex-start', align: 'flex-end' },
    { position: 'center-left', justify: 'center', align: 'flex-start' },
    { position: 'center', justify: 'center', align: 'center' },
    { position: 'center-right', justify: 'center', align: 'flex-end' },
    { position: 'bottom-left', justify: 'flex-end', align: 'flex-start' },
    { position: 'bottom-center', justify: 'flex-end', align: 'center' },
    { position: 'bottom-right', justify: 'flex-end', align: 'flex-end' },
  ];

  for (const { position, justify, align } of expectations) {
    test(`places content at ${position}`, async ({ page }) => {
      await openHarness(page, `position=${position}`);
      // Chromium serializes flex-start/flex-end as flow-start/flow-end.
      const normalize = (value: string): string =>
        value === 'flow-start'
          ? 'flex-start'
          : value === 'flow-end'
            ? 'flex-end'
            : value;
      expect(normalize(await computedStyle(frame(page), 'justify-content'))).toBe(justify);
      expect(normalize(await computedStyle(frame(page), 'align-items'))).toBe(align);
    });
  }

  test('does not derive paragraph alignment from the content position', async ({ page }) => {
    await openHarness(page, 'position=top-right');
    const textAlign = await computedStyle(editorArea(page), 'text-align');
    // Editor default; position must not set text-align on the document.
    expect(['', 'start', 'left']).toContain(textAlign);
  });
});

const LONG_CONTENT =
  '<h3>Responsive heading</h3><p>Text that must wrap without clipping.</p><p>averyveryverylongunbrakentokenextremelylongindeedthatcannotfitsmile</p>';

test.describe('ImageTextOverlay responsive layout', () => {
  const widths = [280, 320, 390, 768, 1024, 1440];

  for (const width of widths) {
    test(`no horizontal overflow at ${width}px container width`, async ({ page }) => {
      // The harness container is pinned to an explicit width so the control
      // measures a real container width — including 280px — independently of
      // the showcase shell layout or viewport. The viewport must still be
      // wide enough for the shell chrome plus the requested container width.
      await page.setViewportSize({ width: width + 400, height: 900 });
      await openHarness(
        page,
        `containerWidth=${width}&content=` + encodeURIComponent(LONG_CONTENT),
      );

      const metrics = await page.evaluate(() => {
        const frame = document.querySelector('[data-image-text-overlay-frame]')!;
        const root = document.querySelector('[data-image-text-overlay-root]')!;
        const layer = document.querySelector('[data-image-text-overlay-content-layer]')!;
        const editor = document.querySelector('.ProseMirror')!;
        // "Text that must wrap without clipping" lives in the first <p>.
        const firstParagraph = editor.querySelector('p')!;
        const editorBox = editor.getBoundingClientRect();
        return {
          rootWidth: root.clientWidth,
          frameWidth: frame.clientWidth,
          frameOverflow: frame.scrollWidth - frame.clientWidth,
          rootOverflow: root.scrollWidth - root.clientWidth,
          layerWithinFrame: layer.getBoundingClientRect().right <= frame.getBoundingClientRect().right + 1,
          editorWithinLayer: editorBox.right <= layer.getBoundingClientRect().right + 1,
          textRendered: (firstParagraph.textContent ?? '').includes('Text that must wrap without clipping.'),
          // When the content is wider than the container it must wrap rather
          // than clip: scroll bounds stay inside the editor's own box.
          editorScrollInside: editor.scrollWidth <= editor.clientWidth + 1,
          paragraphWraps: firstParagraph.getBoundingClientRect().height > parseFloat(getComputedStyle(editor).fontSize),
        };
      });

      expect(metrics.rootWidth).toBe(width);
      expect(metrics.frameWidth).toBe(width);
      expect(metrics.rootOverflow).toBeLessThanOrEqual(1);
      expect(metrics.frameOverflow).toBeLessThanOrEqual(1);
      expect(metrics.layerWithinFrame).toBe(true);
      expect(metrics.editorWithinLayer).toBe(true);
      expect(metrics.textRendered).toBe(true);
      expect(metrics.editorScrollInside).toBe(true);
      expect(metrics.paragraphWraps).toBe(true);
    });
  }

  test('keeps frame height and relative content position stable across mode changes', async ({ page }) => {
    await openHarness(
      page,
      'content=' + encodeURIComponent(LONG_CONTENT),
    );

    const measure = async (): Promise<{
      frameHeight: number;
      contentRatioTop: number;
    }> =>
      page.evaluate(() => {
        const frame = document.querySelector('[data-image-text-overlay-frame]')!;
        const layer = document.querySelector('[data-image-text-overlay-content-layer]')!;
        const frameBox = frame.getBoundingClientRect();
        const layerBox = layer.getBoundingClientRect();
        return {
          frameHeight: frameBox.height,
          contentRatioTop: (layerBox.top - frameBox.top) / frameBox.height,
        };
      });

    const editState = await measure();
    await page.locator('[data-testid="toggle-editable"]').click();
    await expect(textToolbar(page)).toBeHidden();
    const readOnlyState = await measure();

    await page.locator('[data-testid="toggle-editable"]').click();
    await expect(textToolbar(page)).toBeVisible();
    const editStateAgain = await measure();

    // Frame height unchanged when the toolbar appears/disappears.
    expect(Math.abs(readOnlyState.frameHeight - editState.frameHeight))
      .toBeLessThanOrEqual(1);
    expect(Math.abs(editStateAgain.frameHeight - editState.frameHeight))
      .toBeLessThanOrEqual(1);
    // Relative content placement (default bottom-left) is preserved.
    expect(Math.abs(readOnlyState.contentRatioTop - editState.contentRatioTop))
      .toBeLessThan(0.1);
    expect(Math.abs(editStateAgain.contentRatioTop - editState.contentRatioTop))
      .toBeLessThan(0.1);
  });

  test('uses 100% width on narrow frames and 65% on wide ones', async ({ page }) => {
    // Fixed container widths below/above the 480px narrow threshold, so the
    // assertion is driven by the real container — not the shell layout.
    // The ratio settles asynchronously via the ResizeObserver (the harness
    // stays mounted across hash-only navigations), so poll for it.
    await openHarness(page, 'containerWidth=320');
    const narrowRatio = await waitForRatio(page, (ratio) => ratio > 0.95);
    expect(narrowRatio).toBeGreaterThan(0.95);

    await openHarness(page, 'containerWidth=1024');
    const wideRatio = await waitForRatio(page, (ratio) => ratio > 0.6 && ratio < 0.7);
    expect(wideRatio).toBeGreaterThan(0.6);
    expect(wideRatio).toBeLessThan(0.7);
  });

  test('keeps the editor instance across viewport resizes', async ({ page }) => {
    await openHarness(page);
    const handle = await editorArea(page).elementHandle();
    await page.setViewportSize({ width: 390, height: 900 });
    await page.setViewportSize({ width: 1440, height: 900 });
    const stillSame = await page.evaluate(
      (node) => {
        const current = document.querySelector('.ProseMirror');
        return Boolean(current) && current!.isSameNode(node as Element);
      },
      handle,
    );
    expect(stillSame).toBe(true);
  });
});

test.describe('ImageTextOverlay contextual table toolbar', () => {
  test('positions above the table and tracks it after container resizing', async ({ page }) => {
    await openHarness(page, `containerWidth=390&content=${encodeURIComponent('<p><table><tbody><tr><td>Cell 1</td><td>Cell 2</td></tr><tr><td>Cell 3</td><td>Cell 4</td></tr></tbody></table></p>')}`);
    const handle = await editorArea(page).elementHandle();

    // The positioning hook requires the data-text-control-root marker on the
    // control root (ResizeObserver target).
    await expect(
      page.locator('[data-image-text-overlay-root][data-text-control-root]'),
    ).toHaveCount(1);

    // Focus into the table so the contextual toolbar becomes visible.
    await page.locator('.ProseMirror table td').first().click();
    const toolbar = page.locator('[data-text-control-table-toolbar]').first();
    await expect(toolbar).toBeVisible();

    const tableBox = await page.locator('.ProseMirror table').boundingBox();
    const toolbarBox = await toolbar.boundingBox();
    expect(tableBox).not.toBeNull();
    expect(toolbarBox).not.toBeNull();
    expect(toolbarBox!.y + toolbarBox!.height).toBeLessThanOrEqual(tableBox!.y + 1);

    // Resize the container: the ResizeObserver on the root must re-run
    // positioning and the DOM stays intact (no editor remount).
    await page.evaluate(() => {
      const viewport = document.querySelector('[data-testid="harness-viewport"]') as HTMLElement;
      viewport.style.width = '768px';
    });
    await page.waitForTimeout(250);
    await expect(toolbar).toBeVisible();

    const resizedTableBox = await page.locator('.ProseMirror table').boundingBox();
    const resizedToolbarBox = await toolbar.boundingBox();
    expect(resizedTableBox).not.toBeNull();
    expect(resizedToolbarBox).not.toBeNull();
    expect(resizedToolbarBox!.y + resizedToolbarBox!.height)
      .toBeLessThanOrEqual(resizedTableBox!.y + 1);

    const stillSame = await page.evaluate(
      (node) => {
        const current = document.querySelector('.ProseMirror');
        return Boolean(current) && current!.isSameNode(node as Element);
      },
      handle,
    );
    expect(stillSame).toBe(true);
  });
});

test.describe('ImageTextOverlay toolbar accessibility and fonts', () => {
  test('exposes an accessible toolbar and keyboard-reachable controls', async ({ page }) => {
    await openHarness(page);
    const toolbar = page.locator('[aria-label="Text formatting"]').first();
    await expect(toolbar).toHaveAttribute('role', 'toolbar');
    const fontButton = page.locator('button[aria-label="Font family"]').first();
    await fontButton.focus();
    await expect(fontButton).toBeFocused();
  });

  test('font menu stays inside the viewport on narrow frames', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await openHarness(page, 'fontFamilies=true');

    await page.locator('button[aria-label="Font family"]').first().click();
    const option = page.getByRole('option', { name: 'Default', exact: true });
    await expect(option).toBeVisible();

    const listbox = page.locator('[role="listbox"]').first();
    const box = await listbox.boundingBox();
    const viewport = page.viewportSize()!;
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(-1);
    expect(box!.x + box!.width).toBeLessThanOrEqual(viewport.width + 1);
  });

  test('persists the selected font through mode changes', async ({ page }) => {
    await openHarness(page, 'fontFamilies=true');

    // The picker applies the font to the current selection — select text first.
    const paragraph = editorArea(page).locator('p', { hasText: 'Overlay paragraph' }).first();
    await paragraph.click();
    await paragraph.evaluate((el) => {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(el);
      selection!.removeAllRanges();
      selection!.addRange(range);
    });

    await page.locator('button[aria-label="Font family"]').first().click();
    await page.getByRole('option', { name: 'Inter', exact: true }).click();

    await expect
      .poll(async () => (await serializedHtml(page)).toLowerCase().includes('inter'))
      .toBe(true);
    const withFont = await serializedHtml(page);

    await page.locator('[data-testid="toggle-editable"]').click();
    await page.locator('[data-testid="toggle-editable"]').click();
    await expect
      .poll(async () => (await serializedHtml(page)).toLowerCase().includes('inter'))
      .toBe(true);
    expect(await serializedHtml(page)).toBe(withFont);
  });
});

test.describe('ImageTextOverlay theming', () => {
  test('renders correctly under light and dark themes', async ({ page }) => {
    await openHarness(page);
    await expect(textToolbar(page)).toBeVisible();

    await page.locator('[aria-label="Toggle dark theme"]').click();
    await expect(textToolbar(page)).toBeVisible();
    await expect(editorArea(page)).toBeVisible();
    // Overlay text stays readable on the dark theme.
    const color = await computedStyle(surface(page), 'color');
    expect(color).toMatch(/rgb\(255, 255, 255\)|rgb\(255, 209, 102\)/);

    await page.locator('[aria-label="Toggle dark theme"]').click();
    await expect(textToolbar(page)).toBeVisible();
  });
});