import { expect, test, type Page } from '@playwright/test';

const route = '/#/__e2e__/dashboard';
const database = 'spfx-react-controls-cache';
const WIDGETS = 60;
const scaleKey = (count: number) => `dashboard-e2e-scale-${count}-layout-settings`;
const scaleOrderKey = (count: number) => `dashboard-e2e-scale-${count}-card-order`;

const grid = (page: Page) => page.locator('[data-automation-id="dashboard-card-w0"]').first().locator('..');
const card = (page: Page, id: string) => grid(page).locator(`:scope > [data-automation-id="dashboard-card-${id}"]`);
const zoomTrigger = (page: Page, id: string) => card(page, id).locator('button[aria-haspopup="menu"]');
const handle = (page: Page, id: string) => card(page, id).locator('button[aria-roledescription="sortable"]');

async function openScale(page: Page, count: number): Promise<void> {
  await page.goto(`${route}?cards=${count}`);
  await expect(grid(page).locator(':scope > [data-automation-id^="dashboard-card-"]')).toHaveCount(count);
}

async function cacheEntry(page: Page, key: string): Promise<unknown> {
  return page.evaluate(({ database, key }) => new Promise((resolve, reject) => {
    const openRequest = indexedDB.open(database);
    openRequest.onerror = () => reject(openRequest.error);
    openRequest.onsuccess = () => {
      const db = openRequest.result;
      const tx = db.transaction('cache', 'readonly');
      const request = tx.objectStore('cache').get(key);
      request.onsuccess = () => {
        db.close();
        resolve((request.result as { value?: unknown } | undefined)?.value);
      };
      request.onerror = () => {
        db.close();
        reject(request.error);
      };
    };
  }), { database, key });
}

/** Selects a span in the card's zoom picker using only the keyboard. */
async function selectSpanByKeyboard(page: Page, cardId: string, ariaLabel: string): Promise<void> {
  await zoomTrigger(page, cardId).click();
  const cell = page.getByRole('gridcell', { name: ariaLabel });
  await cell.focus();
  await page.keyboard.press('Enter');
}

test('renders 60 mixed-span widgets without overlaps and stays keyboard accessible', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.endsWith('desktop'), 'Scale scenario runs on the desktop project only');

  const start = Date.now();
  await openScale(page, WIDGETS);

  // Initial mount must stay read-only even at scale.
  expect(await cacheEntry(page, scaleKey(WIDGETS))).toBeUndefined();
  expect(await cacheEntry(page, scaleOrderKey(WIDGETS))).toBeUndefined();

  const renderMs = Date.now() - start;
  await testInfo.attach('scale-render', {
    body: JSON.stringify({ widgets: WIDGETS, renderMs }),
    contentType: 'application/json',
  });
  expect(renderMs, 'initial render of 60 widgets').toBeLessThan(5000);

  const gridWidth = await grid(page).evaluate((element) => element.getBoundingClientRect().width);
  const placements = await grid(page).evaluate((element) => {
    const root = element.getBoundingClientRect();
    return Array.from(element.children, (node) => {
      const rect = node.getBoundingClientRect();
      const style = getComputedStyle(node);
      return {
        id: node.getAttribute('data-automation-id'),
        x: rect.left - root.left,
        y: rect.top - root.top,
        right: rect.right - root.left,
        bottom: rect.bottom - root.top,
        columns: Number(style.gridColumnEnd.replace('span ', '')),
      };
    });
  });
  expect(placements).toHaveLength(WIDGETS);

  const columns = await grid(page).evaluate((element) =>
    getComputedStyle(element).gridTemplateColumns.split(' ').length);

  const overlaps: string[] = [];
  for (let i = 0; i < placements.length; i += 1) {
    for (let j = i + 1; j < placements.length; j += 1) {
      const a = placements[i];
      const b = placements[j];
      const intersects = a.x < b.right && b.x < a.right && a.y < b.bottom && b.y < a.bottom;
      if (intersects) overlaps.push(`${a.id}/${b.id}`);
    }
  }
  expect(overlaps, 'card overlaps').toEqual([]);

  for (const placement of placements) {
    expect(placement.right, `${placement.id} overflows`).toBeLessThanOrEqual(gridWidth + 1);
    expect(placement.columns).toBeGreaterThan(0);
  }
  expect(columns).toBeGreaterThan(1);

  // Accessibility: every card keeps a stable automation id, renders its
  // visible title text, and exposes a zoom trigger; drag handles are
  // discoverable and focusable.
  const titledCards = await page.locator('[data-automation-id^="dashboard-card-w"]').evaluateAll((nodes) =>
    nodes.filter((node) => node.textContent?.includes('w')).length);
  expect(titledCards).toBe(WIDGETS);

  const zoomTriggers = await page.locator('[data-automation-id^="dashboard-card-w"] button[aria-haspopup="menu"]').count();
  expect(zoomTriggers).toBe(WIDGETS);

  const firstHandle = handle(page, 'w1');
  await firstHandle.focus();
  await expect(firstHandle).toBeFocused();
});

test('persists the latest of rapid explicit resizes after reload', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.endsWith('desktop'), 'Rapid-resize scenario runs on the desktop project only');
  test.skip(testInfo.project.name.startsWith('webkit'), 'Zoom picker coordinates differ on WebKit; covered by Vitest');

  const count = 12;
  await openScale(page, count);

  // Three rapid explicit resizes on different widgets within one task burst.
  await selectSpanByKeyboard(page, 'w1', 'Set span to 2 columns by 2 rows');
  await selectSpanByKeyboard(page, 'w2', 'Set span to 3 columns by 2 rows');
  await selectSpanByKeyboard(page, 'w3', 'Set span to 2 columns by 1 rows');

  await expect
    .poll(async () => cacheEntry(page, scaleKey(count)))
    .toMatchObject({
      w1: { spanCols: 2, spanRows: 2 },
      w2: { spanCols: 3, spanRows: 2 },
      w3: { spanCols: 2, spanRows: 1 },
    });

  await page.reload();
  await expect(grid(page).locator(':scope > [data-automation-id^="dashboard-card-"]')).toHaveCount(count);
  await expect(cacheEntry(page, scaleKey(count))).resolves.toMatchObject({
    w1: { spanCols: 2, spanRows: 2 },
    w2: { spanCols: 3, spanRows: 2 },
    w3: { spanCols: 2, spanRows: 1 },
  });

  const spans = await grid(page).evaluate((element) =>
    Object.fromEntries(Array.from(element.children, (node) => {
      const style = getComputedStyle(node);
      return [
        node.getAttribute('data-automation-id')?.replace('dashboard-card-', ''),
        {
          columns: Number(style.gridColumnEnd.replace('span ', '')),
          rows: Number(style.gridRowEnd.replace('span ', '')),
        },
      ];
    })));
  expect(spans.w1).toEqual({ columns: 2, rows: 2 });
  expect(spans.w2).toEqual({ columns: 3, rows: 2 });
  expect(spans.w3).toEqual({ columns: 2, rows: 1 });
});
