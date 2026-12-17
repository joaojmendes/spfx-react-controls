import { expect, test, type Locator, type Page } from '@playwright/test';

const ROUTE = '/#/__e2e__/textcontrol';

const fontFamiliesQuery = (extra = ''): string =>
  `${ROUTE}?fontFamilies=true${extra ? `&${extra}` : ''}`;

const editor = (page: Page): Locator => page.locator('.ProseMirror').first();
const pickerButton = (page: Page): Locator =>
  page.locator('button[aria-label="Font family"]').first();
const serializedHtml = async (page: Page): Promise<string> =>
  page
    .locator('[data-testid="serialized-html"]')
    .evaluate((node) => node.textContent ?? '');

async function openHarness(page: Page, query = ''): Promise<void> {
  await page.goto(fontFamiliesQuery(query), { waitUntil: 'domcontentloaded' });
  await editor(page).waitFor({ state: 'visible', timeout: 30000 });
  await expect(pickerButton(page)).toBeVisible();
}

/** Drags the mouse from the start of one text to the end of another.
 *
 * Re-selecting at an identical position can be swallowed by ProseMirror's
 * drag-existing-selection behavior, so each attempt jitters the start point
 * and the resulting selection is verified.
 */
async function selectBetween(
  page: Page,
  startText: string,
  endText: string,
): Promise<void> {
  const start = editor(page).locator('p', { hasText: startText }).first();
  const end = editor(page).locator('p', { hasText: endText }).first();
  const startBox = await start.boundingBox();
  const endBox = await end.boundingBox();
  if (!startBox || !endBox) throw new Error(`Cannot locate "${startText}" or "${endText}"`);

  for (const [startDx, endDx] of [[4, 60], [9, 75], [14, 90]]) {
    await page.mouse.move(startBox.x + startDx, startBox.y + startBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(endBox.x + endDx, endBox.y + endBox.height / 2, { steps: 10 });
    await page.mouse.up();
    const selected = await page.evaluate(() => window.getSelection()?.toString() ?? '');
    if (selected.length > 0) return;
    // Let ProseMirror settle after a swallowed drag before retrying.
    await page.waitForTimeout(150);
  }
  throw new Error(`Selection of "${startText}".. "${endText}" never registered`);
}

async function openFontList(page: Page): Promise<void> {
  await pickerButton(page).click();
  await expect(page.getByRole('option', { name: 'Default', exact: true })).toBeVisible();
}

async function applyFontByName(page: Page, name: string, exact = true): Promise<void> {
  await openFontList(page);
  await page.getByRole('option', { name, exact }).click();
  await expect(pickerButton(page)).toBeVisible();
}

const editorHtml = async (page: Page): Promise<string> =>
  editor(page).evaluate((node) => node.innerHTML);

const pickerLabel = async (page: Page): Promise<string> =>
  (await pickerButton(page).innerText()).trim();

const paragraphHtml = async (page: Page, text: string): Promise<string> =>
  editor(page)
    .locator('p', { hasText: text })
    .first()
    .evaluate((node) => node.innerHTML);

async function setTheme(page: Page, mode: 'light' | 'dark'): Promise<void> {
  await page.addInitScript(
    ([theme]) => window.localStorage.setItem('spfx-react-controls-web:theme-mode', theme),
    [mode],
  );
}

test.describe('TextControl font family picker', () => {
  test('applies a Brand Center font to a selection with the mouse', async ({ page }) => {
    await openHarness(page);

    await selectBetween(page, 'Formatting target', 'Formatting target');
    await applyFontByName(page, 'Inter');

    expect(await paragraphHtml(page, 'Formatting target')).toContain('Inter');
    expect(await pickerLabel(page)).toBe('Inter');
    expect(await serializedHtml(page)).toContain('Inter');
  });

  test('applies a font through keyboard navigation', async ({ page }) => {
    await openHarness(page);

    // Keyboard-opened combobox: Enter opens the list, arrows navigate it
    // (Default first, then the Brand Center fixture), Enter applies.
    await selectBetween(page, 'Link target', 'Link target');
    await pickerButton(page).focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(pickerButton(page)).toBeVisible();

    expect(await paragraphHtml(page, 'Link target')).toContain('Inter');
    expect(await pickerLabel(page)).toBe('Inter');
  });

  test('Default option removes the font family and reload normalizes stored values', async ({
    page,
  }) => {
    await openHarness(page);

    await selectBetween(page, 'Formatting target', 'Formatting target');
    await applyFontByName(page, 'Inter');
    expect(await paragraphHtml(page, 'Formatting target')).toContain('Inter');

    await selectBetween(page, 'Formatting target', 'Formatting target');
    await openFontList(page);
    await page.getByRole('option', { name: 'Default', exact: true }).click();

    expect(await paragraphHtml(page, 'Formatting target')).not.toContain('Inter');
    expect(await pickerLabel(page)).toBe('Default');
  });

  test('reports mixed selections and resolves them with one font', async ({ page }) => {
    await openHarness(page);

    await selectBetween(page, 'Formatting target', 'Formatting target');
    await applyFontByName(page, 'Inter');
    await selectBetween(page, 'Secondary target', 'Secondary target');
    await applyFontByName(page, 'Inter Display');

    // Selection spans both paragraphs, which now carry different fonts.
    await selectBetween(page, 'Formatting target', 'Secondary target');
    expect(await pickerLabel(page)).toBe('Mixed fonts');

    await applyFontByName(page, 'Inter');
    expect(await pickerLabel(page)).toBe('Inter');
    expect(await paragraphHtml(page, 'Formatting target')).toContain('Inter');
    expect(await paragraphHtml(page, 'Secondary target')).toContain('Inter');
  });

  test('undoes and redoes font formatting', async ({ page }) => {
    await openHarness(page);

    await selectBetween(page, 'Formatting target', 'Formatting target');
    await applyFontByName(page, 'Inter');
    expect(await paragraphHtml(page, 'Formatting target')).toContain('Inter');

    await editor(page).click();
    await page.keyboard.press('ControlOrMeta+z');
    await expect
      .poll(async () => (await paragraphHtml(page, 'Formatting target')).includes('Inter'))
      .toBe(false);

    await page.keyboard.press('ControlOrMeta+Shift+z');
    await expect
      .poll(async () => (await paragraphHtml(page, 'Formatting target')).includes('Inter'))
      .toBe(true);
  });

  test('reloads saved content and reflects the stored font in the picker', async ({ page }) => {
    await openHarness(page);

    await selectBetween(page, 'Formatting target', 'Formatting target');
    await applyFontByName(page, 'Inter');
    const html = await serializedHtml(page);
    expect(html).toContain('Inter');

    // Reload the harness with the persisted HTML to verify normalization.
    await page.goto(
      `${ROUTE}?fontFamilies=true&content=${encodeURIComponent(html)}`,
      { waitUntil: 'domcontentloaded' },
    );
    await editor(page).waitFor({ state: 'visible', timeout: 30000 });

    expect(await paragraphHtml(page, 'Formatting target')).toContain('Inter');
    await selectBetween(page, 'Formatting target', 'Formatting target');
    expect(await pickerLabel(page)).toBe('Inter');
  });

  test('format painter removes a font family across a heterogeneous selection', async ({
    page,
  }) => {
    await openHarness(page);

    // Give the painter source a font family; the destination keeps none.
    await selectBetween(page, 'Painter source', 'Painter source');
    await applyFontByName(page, 'Inter');
    expect(await paragraphHtml(page, 'Painter source')).toContain('Inter');

    // Snapshot copied from the plain destination: no font family.
    await selectBetween(page, 'Painter destination', 'Painter destination');
    await page.locator('button[aria-label="Format painter"]').click();

    // Target spans an Inter paragraph and a plain one.
    await selectBetween(page, 'Painter source', 'Painter destination');
    await page.locator('button[aria-label="Format painter"]').click();

    // The font family stored on the non-first mark is removed too.
    expect(await paragraphHtml(page, 'Painter source')).not.toContain('Inter');
    expect(await paragraphHtml(page, 'Painter destination')).not.toContain('Inter');
  });

  for (const theme of ['light', 'dark'] as const) {
    test(`loads the real font files and renders formatted text in the ${theme} theme`, async ({
      page,
    }) => {
      await setTheme(page, theme);
      await openHarness(page);

      // The Brand Center fixture must actually load, not just serialize.
      const loadedFaces = await page.evaluate(() =>
        document.fonts.load('400 16px Inter').then((faces) => faces.length),
      );
      expect(loadedFaces, 'Inter font faces must be registered').toBeGreaterThan(0);
      expect(await page.evaluate(() => document.fonts.check('16px Inter'))).toBe(true);

      await selectBetween(page, 'Formatting target', 'Formatting target');
      await applyFontByName(page, 'Inter');

      const fontFamily = await editor(page)
        .locator('p', { hasText: 'Formatting target' })
        .first()
        .evaluate((node) => {
          const target = node.querySelector('span') ?? node;
          return getComputedStyle(target).fontFamily;
        });
      expect(fontFamily).toContain('Inter');

      await testInfoScreenshot(page, theme);
    });
  }
});

async function testInfoScreenshot(page: Page, theme: string): Promise<void> {
  await page.screenshot({ path: `test-results/text-control/artifacts/font-${theme}.png`, fullPage: false });
}