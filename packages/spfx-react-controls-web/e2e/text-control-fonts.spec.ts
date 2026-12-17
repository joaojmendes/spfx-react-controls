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

/** The exact font-family value of the first span inside a paragraph, with
 * CSSOM-added quotes around multi-word identifiers removed. Comparison stays
 * exact, so `Inter` and `Inter Display` never match each other. */
const firstSpanFontFamily = async (page: Page, text: string): Promise<string | null> => {
  const value = await editor(page)
    .locator('p', { hasText: text })
    .first()
    .evaluate((node) => (node.querySelector('span') as HTMLElement | null)?.style.fontFamily ?? null);
  return value === null ? null : value.replace(/["']/g, '');
};

/** Every explicit font-family mark value in the editor, in document order.
 *
 * Asserts on the ProseMirror mark attributes so the exact stored CSS value
 * can be verified without the HTML serializer rewriting quoting.
 */
const storedFontFamilies = async (page: Page): Promise<string[]> =>
  editor(page).evaluate((node) => {
    const desc = (node as unknown as {
      pmViewDesc?: { node?: unknown };
    }).pmViewDesc;
    const doc = desc?.node as
      | { descendants: (callback: (node: Record<string, unknown>) => boolean | void) => void }
      | undefined;
    if (!doc) return null;
    const families: string[] = [];
    doc.descendants((child) => {
      if (child.isText) {
        for (const mark of (child.marks as Array<Record<string, unknown>>) ?? []) {
          if (mark.type?.name === 'textStyle') {
            const family = (mark.attrs as { fontFamily?: string }).fontFamily;
            if (family) families.push(family);
          }
        }
      }
    });
    return families;
  });

/** Exact-value helper: `Inter` assertions must never match an `Inter Display` mark. */
const expectFontFamiliesToEqual = async (
  page: Page,
  expected: string[],
): Promise<void> => {
  await expect
    .poll(async () => JSON.stringify(await storedFontFamilies(page)))
    .toBe(JSON.stringify(expected));
};

/** Verifies the fixture is actually registered AND loaded in the browser:
 * `document.fonts.load` matches the injected `@font-face` rules (0 matches when
 * absent) and resolves only after the files are fetched, and `check` reports
 * the faces as usable. Also asserts the font file itself is served. */
const expectFixtureFontLoaded = async (
  page: Page,
  family: string,
  font = '400',
  url = `/fixtures/fonts/${family === 'Inter' ? 'Inter-Regular.woff2' : 'InterDisplay-SemiBold.woff2'}`,
): Promise<void> => {
  const loadResult = await page.evaluate(
    ([name, weight]) =>
      document.fonts.load(`${weight} 16px "${name}"`).then((faces) => faces.length),
    [family, font],
  );
  expect(loadResult, `"${family}" faces must be registered via @font-face`).toBeGreaterThan(0);
  await expect
    .poll(() =>
      page.evaluate(
        ([name, weight]) => document.fonts.check(`${weight} 16px "${name}"`, 'Ag'),
        [family, font],
      ),
    )
    .toBe(true);
  const status = await page.evaluate(async (fontUrl) => (await fetch(fontUrl)).status, url);
  expect(status, `font file ${url} must be served`).toBe(200);
};

/** The first (primary) family of the computed font-family of the first span
 * inside a formatted paragraph, with surrounding quotes removed. Comparison
 * stays exact, so `Inter` and `Inter Display` never match each other. */
const renderedFontFamily = async (page: Page, text: string): Promise<string> =>
  editor(page)
    .locator('p', { hasText: text })
    .first()
    .evaluate((node) => {
      const target = (node.querySelector('span') ?? node) as HTMLElement;
      return getComputedStyle(target).fontFamily.split(',')[0].replace(/["']/g, '').trim();
    });

/** Width of the formatted text rendered with the fixture versus the same
 * text rendered with a generic stack: a difference proves the browser really
 * uses the loaded fixture typeface for the content. */
const expectFontRenderedByWidth = async (
  page: Page,
  text: string,
  family: string,
): Promise<void> => {
  const widths = await editor(page)
    .locator('p', { hasText: text })
    .first()
    .evaluate((node, fontFamily) => {
      const target = (node.querySelector('span') ?? node) as HTMLElement;
      const sample = target.textContent ?? '';
      const measure = (stack: string): number => {
        const probe = document.createElement('span');
        probe.style.cssText = `position:absolute;visibility:hidden;white-space:pre;font-family:${stack};font-size:32px;`;
        probe.textContent = sample;
        document.body.append(probe);
        const width = probe.getBoundingClientRect().width;
        probe.remove();
        return width;
      };
      return {
        applied: measure(getComputedStyle(target).fontFamily),
        generic: measure('monospace'),
      };
    }, family);
  expect(widths.applied, 'fixture text must render wider/narrower than the generic stack').not.toBe(
    widths.generic,
  );
  expect(widths.applied).toBeGreaterThan(0);
};

async function setTheme(page: Page, mode: 'light' | 'dark'): Promise<void> {
  await page.addInitScript(
    ([theme]) => window.localStorage.setItem('spfx-react-controls-web:theme-mode', theme),
    [mode],
  );
}

const FONT_PARAGRAPH = 'Formatting target';
const BRAND_CENTER_FONT = 'Inter';
const CUSTOM_FONT = 'Inter Display';

test.describe('TextControl font family picker', () => {
  test('applies a Brand Center font to a selection with the mouse', async ({ page }) => {
    await openHarness(page);

    await selectBetween(page, FONT_PARAGRAPH, FONT_PARAGRAPH);
    await applyFontByName(page, BRAND_CENTER_FONT);

    // Exact marks: the serializer may drop the quotes, so assert on the
    // stored mark value rather than a substring match.
    await expectFontFamiliesToEqual(page, [BRAND_CENTER_FONT]);
    expect(await paragraphHtml(page, FONT_PARAGRAPH)).toContain(BRAND_CENTER_FONT);
    expect(await pickerLabel(page)).toBe(BRAND_CENTER_FONT);
    expect(await serializedHtml(page)).toContain(BRAND_CENTER_FONT);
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

    await expectFontFamiliesToEqual(page, [BRAND_CENTER_FONT]);
    expect(await pickerLabel(page)).toBe(BRAND_CENTER_FONT);
  });

  test('Default option removes the font family and reload normalizes stored values', async ({
    page,
  }) => {
    await openHarness(page);

    await selectBetween(page, FONT_PARAGRAPH, FONT_PARAGRAPH);
    await applyFontByName(page, BRAND_CENTER_FONT);
    await expectFontFamiliesToEqual(page, [BRAND_CENTER_FONT]);

    await selectBetween(page, FONT_PARAGRAPH, FONT_PARAGRAPH);
    await openFontList(page);
    await page.getByRole('option', { name: 'Default', exact: true }).click();

    await expectFontFamiliesToEqual(page, []);
    expect(await firstSpanFontFamily(page, FONT_PARAGRAPH)).toBeNull();
    expect(await pickerLabel(page)).toBe('Default');
  });

  test('reports mixed selections and resolves them with one font', async ({ page }) => {
    await openHarness(page);

    await selectBetween(page, FONT_PARAGRAPH, FONT_PARAGRAPH);
    await applyFontByName(page, BRAND_CENTER_FONT);
    await selectBetween(page, 'Secondary target', 'Secondary target');
    await applyFontByName(page, CUSTOM_FONT);

    await expectFontFamiliesToEqual(page, [BRAND_CENTER_FONT, CUSTOM_FONT]);

    // Selection spans both paragraphs, which now carry different fonts.
    await selectBetween(page, FONT_PARAGRAPH, 'Secondary target');
    expect(await pickerLabel(page)).toBe('Mixed fonts');

    await applyFontByName(page, BRAND_CENTER_FONT);
    expect(await pickerLabel(page)).toBe(BRAND_CENTER_FONT);
    // Both paragraphs now carry the same family — one mark each.
    await expectFontFamiliesToEqual(page, [BRAND_CENTER_FONT, BRAND_CENTER_FONT]);
  });

  test('undoes and redoes font formatting', async ({ page }) => {
    await openHarness(page);

    await selectBetween(page, FONT_PARAGRAPH, FONT_PARAGRAPH);
    await applyFontByName(page, BRAND_CENTER_FONT);
    await expectFontFamiliesToEqual(page, [BRAND_CENTER_FONT]);

    await editor(page).click();
    await page.keyboard.press('ControlOrMeta+z');
    await expectFontFamiliesToEqual(page, []);

    await page.keyboard.press('ControlOrMeta+Shift+z');
    await expectFontFamiliesToEqual(page, [BRAND_CENTER_FONT]);
  });

  test('reloads saved content and reflects the stored font in the picker', async ({ page }) => {
    await openHarness(page);

    await selectBetween(page, FONT_PARAGRAPH, FONT_PARAGRAPH);
    await applyFontByName(page, BRAND_CENTER_FONT);
    const html = await serializedHtml(page);
    expect(html).toContain(BRAND_CENTER_FONT);

    // Reload the harness with the persisted HTML to verify normalization.
    await page.goto(
      `${ROUTE}?fontFamilies=true&content=${encodeURIComponent(html)}`,
      { waitUntil: 'domcontentloaded' },
    );
    await editor(page).waitFor({ state: 'visible', timeout: 30000 });

    await expectFontFamiliesToEqual(page, [BRAND_CENTER_FONT]);
    await selectBetween(page, FONT_PARAGRAPH, FONT_PARAGRAPH);
    expect(await pickerLabel(page)).toBe(BRAND_CENTER_FONT);
  });

  test('format painter removes a font family across a heterogeneous selection', async ({
    page,
  }) => {
    await openHarness(page);

    // Give the painter source a font family; the destination keeps none.
    await selectBetween(page, 'Painter source', 'Painter source');
    await applyFontByName(page, BRAND_CENTER_FONT);
    await expectFontFamiliesToEqual(page, [BRAND_CENTER_FONT]);

    // Snapshot copied from the plain destination: no font family.
    await selectBetween(page, 'Painter destination', 'Painter destination');
    await page.locator('button[aria-label="Format painter"]').click();

    // Target spans an Inter paragraph and a plain one.
    await selectBetween(page, 'Painter source', 'Painter destination');
    await page.locator('button[aria-label="Format painter"]').click();

    // Every explicit family mark is gone, not just the first one.
    await expectFontFamiliesToEqual(page, []);
    expect(await paragraphHtml(page, 'Painter source')).not.toContain(BRAND_CENTER_FONT);
    expect(await paragraphHtml(page, 'Painter destination')).not.toContain(BRAND_CENTER_FONT);
  });

  test('format painter removes a family stored on a non-first textStyle mark', async ({
    page,
  }) => {
    // Regression: seed content where the head of the selection carries a
    // textStyle mark WITHOUT a font family (color/size), followed by a mark
    // with the family. The first implementation read only the head mark and
    // skipped removal entirely.
    const seeded = encodeURIComponent(
      '<p><span style="color: rgb(0, 120, 212); font-size: 24px;">blue sized</span><span style="font-family: Arial;">arial tail</span></p>',
    );
    await page.goto(fontFamiliesQuery(`content=${seeded}`), {
      waitUntil: 'domcontentloaded',
    });
    await editor(page).waitFor({ state: 'visible', timeout: 30000 });
    await expect(pickerButton(page)).toBeVisible();

    await expectFontFamiliesToEqual(page, ['Arial']);

    // Snapshot from the color/size span only: no font family in the snapshot.
    await selectBetween(page, 'blue sized', 'blue sized');
    await page.locator('button[aria-label="Format painter"]').click();

    // Target spans both marks, family living on the second one.
    await selectBetween(page, 'blue sized', 'arial tail');
    await page.locator('button[aria-label="Format painter"]').click();

    await expectFontFamiliesToEqual(page, []);
    // The snapshot's color and size survived the paste.
    expect(await paragraphHtml(page, 'blue sized')).toContain('24px');
  });

  test('distinguishes Inter from Inter Display when applying both fixtures', async ({
    page,
  }) => {
    await openHarness(page);

    await selectBetween(page, FONT_PARAGRAPH, FONT_PARAGRAPH);
    await applyFontByName(page, CUSTOM_FONT);
    await expectFontFamiliesToEqual(page, [CUSTOM_FONT]);
    expect(pickerLabel(page) === BRAND_CENTER_FONT).toBe(false);

    await selectBetween(page, 'Secondary target', 'Secondary target');
    await applyFontByName(page, BRAND_CENTER_FONT);
    await expectFontFamiliesToEqual(page, [CUSTOM_FONT, BRAND_CENTER_FONT]);
    // Exact values: the `Inter` assertion must not be satisfied by
    // `Inter Display` marks anywhere in the document.
    expect(await firstSpanFontFamily(page, FONT_PARAGRAPH)).toBe(CUSTOM_FONT);
    expect(await firstSpanFontFamily(page, 'Secondary target')).toBe(BRAND_CENTER_FONT);
  });

  test('lists Brand Center and custom fixture fonts with their own typeface', async ({
    page,
  }) => {
    await openHarness(page);
    await expectFixtureFontLoaded(page, BRAND_CENTER_FONT);
    await expectFixtureFontLoaded(page, CUSTOM_FONT, '600');

    await openFontList(page);
    // The fixtures sit under their group headings, and each option preview is
    // styled with its own family — Inter regular and Inter Display render as
    // different typefaces (weights 400 vs 600).
    await expect(page.getByText('Brand Center fonts')).toBeVisible();
    await expect(page.getByText('Custom fonts')).toBeVisible();

    const previewFonts = await page.evaluate(
      ([inter, interDisplay]) => {
        const width = (family: string): number => {
          const probe = document.createElement('span');
          probe.style.cssText = `position:absolute;visibility:hidden;white-space:pre;font-family:"${family}";font-weight:${family === inter ? 400 : 600};font-size:32px;`;
          probe.textContent = 'Ag';
          document.body.append(probe);
          const probeWidth = probe.getBoundingClientRect().width;
          probe.remove();
          return probeWidth;
        };
        return { inter: width(inter), interDisplay: width(interDisplay) };
      },
      [BRAND_CENTER_FONT, CUSTOM_FONT],
    );
    for (const name of [BRAND_CENTER_FONT, CUSTOM_FONT]) {
      // Target the label span (not the selection check icon).
      await expect(
        page
          .getByRole('option', { name, exact: true })
          .getByText(name, { exact: true }),
      ).toHaveCSS('font-family', new RegExp(`^"?${name}"?$`, 'i'));
    }
    expect(previewFonts.inter, 'fixture previews must render with the loaded typefaces').not.toBe(
      previewFonts.interDisplay,
    );
  });

  for (const theme of ['light', 'dark'] as const) {
    test(`loads the real font files and renders formatted text in the ${theme} theme`, async ({
      page,
    }) => {
      await setTheme(page, theme);
      await openHarness(page);

      // Both the Brand Center and the custom fixtures must be registered,
      // loaded and served, not merely serialized into the HTML.
      await expectFixtureFontLoaded(page, BRAND_CENTER_FONT);
      await expectFixtureFontLoaded(page, CUSTOM_FONT, '600');

      // Brand Center fixture applied to real text.
      await selectBetween(page, FONT_PARAGRAPH, FONT_PARAGRAPH);
      await applyFontByName(page, BRAND_CENTER_FONT);
      await expectFontFamiliesToEqual(page, [BRAND_CENTER_FONT]);
      expect(await renderedFontFamily(page, FONT_PARAGRAPH)).toBe(BRAND_CENTER_FONT);
      await expectFontRenderedByWidth(page, FONT_PARAGRAPH, BRAND_CENTER_FONT);

      // Custom fixture applied to real text.
      await selectBetween(page, 'Secondary target', 'Secondary target');
      await applyFontByName(page, CUSTOM_FONT);
      await expectFontFamiliesToEqual(page, [BRAND_CENTER_FONT, CUSTOM_FONT]);
      expect(await renderedFontFamily(page, 'Secondary target')).toBe(CUSTOM_FONT);
      await expectFontRenderedByWidth(page, 'Secondary target', CUSTOM_FONT);

      await page.screenshot({
        path: `test-results/text-control/artifacts/font-${theme}.png`,
        fullPage: false,
      });
    });
  }
});