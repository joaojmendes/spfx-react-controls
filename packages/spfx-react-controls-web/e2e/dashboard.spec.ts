import { expect, test, type CDPSession, type Locator, type Page } from '@playwright/test';

const route = '/#/__e2e__/dashboard';
const database = 'spfx-react-controls-cache';
const sizesKey = 'dashboard-e2e-smart-layout-settings';
const orderKey = 'dashboard-e2e-smart-card-order';
const classicSizesKey = 'dashboard-e2e-classic-layout-settings';
const classicOrderKey = 'dashboard-e2e-classic-card-order';
const ids = ['a', 'b', 'c', 'd', 'e'];
const desktop = { width: 1600, height: 1000 };
const mobile = { width: 390, height: 844 };

interface CacheState {
  sizes?: Record<string, { spanCols: number; spanRows: number }>;
  order?: string[];
}

const fixture = (page: Page) => page.getByTestId('dashboard-fixture');
const grid = (page: Page) => fixture(page).locator('[data-automation-id="dashboard-card-a"]').first().locator('..');
const card = (page: Page, id: string) => grid(page).locator(`:scope > [data-automation-id="dashboard-card-${id}"]`);
const handle = (page: Page, id: string) => card(page, id).locator('button[aria-roledescription="sortable"]');

async function open(page: Page, query = ''): Promise<void> {
  await page.goto(`${route}${query}`);
  await expect(grid(page).locator(':scope > [data-automation-id^="dashboard-card-"]')).toHaveCount(ids.length);
}

async function layout(page: Page) {
  return grid(page).evaluate((element) => {
    const root = element.getBoundingClientRect();
    const round = (value: number) => Math.round(value * 100) / 100;
    return Array.from(element.children, (node) => {
      const rect = node.getBoundingClientRect();
      const style = getComputedStyle(node);
      return {
        id: node.getAttribute('data-automation-id')?.replace('dashboard-card-', ''),
        row: style.gridRowStart,
        column: style.gridColumnStart,
        columns: Number(style.gridColumnEnd.replace('span ', '')),
        rows: Number(style.gridRowEnd.replace('span ', '')),
        x: round(rect.left - root.left),
        y: round(rect.top - root.top),
        width: round(rect.width),
        height: round(rect.height),
      };
    });
  });
}

async function columnCount(page: Page): Promise<number> {
  return grid(page).evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(' ').length);
}

async function cache(page: Page, mode: 'smart' | 'classic' = 'smart'): Promise<CacheState> {
  return page.evaluate(({ database, sizesKey, orderKey }) => new Promise<CacheState>((resolve, reject) => {
    const openRequest = indexedDB.open(database);
    openRequest.onerror = () => reject(openRequest.error);
    openRequest.onsuccess = () => {
      const db = openRequest.result;
      const tx = db.transaction('cache', 'readonly');
      const store = tx.objectStore('cache');
      const sizes = store.get(sizesKey);
      const order = store.get(orderKey);
      tx.oncomplete = () => {
        resolve({ sizes: sizes.result?.value, order: order.result?.value });
        db.close();
      };
      tx.onerror = () => { reject(tx.error); db.close(); };
    };
  }), {
    database,
    sizesKey: mode === 'smart' ? sizesKey : classicSizesKey,
    orderKey: mode === 'smart' ? orderKey : classicOrderKey,
  });
}

async function writes(page: Page): Promise<string[]> {
  // A read transaction follows earlier writes and makes their completed
  // transactions observable without replacing IndexedDB or its requests.
  await cache(page);
  return page.evaluate(() => Reflect.get(window, 'dashboardCacheWrites') as string[]);
}

async function expectedOrder(page: Page): Promise<string[]> {
  const visual = (await layout(page)).map(({ id }) => id ?? '');
  const from = visual.indexOf('b');
  const to = visual.indexOf('a');
  expect(from).toBeGreaterThan(to);
  visual.splice(from, 1);
  visual.splice(to, 0, 'b');
  return visual;
}

async function point(locator: Locator, topInset?: number) {
  const rect = await locator.boundingBox();
  if (!rect) throw new Error('Drag target has no browser bounding box');
  return { x: rect.x + rect.width / 2, y: rect.y + (topInset ?? rect.height / 2) };
}

async function startPointer(page: Page) {
  const a = card(page, 'a');
  const b = handle(page, 'b');
  await a.scrollIntoViewIfNeeded();
  await expect(b.locator('svg')).toBeVisible();
  await b.hover();
  const destination = await point(a, 20);
  await page.mouse.down();
  await expect(b).toHaveAttribute('aria-pressed', 'true');
  await page.mouse.move(destination.x, destination.y, { steps: 8 });
}

async function startKeyboard(page: Page): Promise<void> {
  const b = handle(page, 'b');
  await b.focus();
  await page.keyboard.press('Space');
  await expect(b).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('ArrowLeft');
}

async function touchMove(client: CDPSession, from: { x: number; y: number }, to: { x: number; y: number }) {
  for (let step = 1; step <= 8; step += 1) {
    await client.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: from.x + (to.x - from.x) * step / 8, y: from.y + (to.y - from.y) * step / 8 }],
    });
  }
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(({ database, keys }) => {
    const committed: string[] = [];
    Reflect.set(window, 'dashboardCacheWrites', committed);
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, key) {
      const request = key === undefined ? put.call(this, value) : put.call(this, value, key);
      const entryKey = value?.key;
      if (this.transaction.db.name === database && keys.includes(entryKey)) {
        this.transaction.addEventListener('complete', () => committed.push(entryKey), { once: true });
      }
      return request;
    };
  }, { database, keys: [sizesKey, orderKey, classicSizesKey, classicOrderKey] });
});

test('packs mixed spans in browser reading order without overlap', async ({ page }, testInfo) => {
  await open(page);
  const columns = await columnCount(page);
  const expectedColumns = testInfo.project.name.endsWith('mobile') ? 1
    : testInfo.project.name.endsWith('tablet') ? 2 : 3;
  expect(columns).toBe(expectedColumns);
  const placed = await layout(page);
  expect(placed.map(({ id }) => id).sort()).toEqual(ids);
  expect(placed).toEqual([...placed].sort((a, b) => a.y - b.y || a.x - b.x));
  expect(placed.find(({ id }) => id === 'b')).toMatchObject({ rows: 3, columns: 1 });
  expect(placed.find(({ id }) => id === 'c')).toMatchObject({ rows: 2, columns: Math.min(columns, 2) });
  for (const [index, a] of placed.entries()) {
    for (const b of placed.slice(index + 1)) {
      const overlaps = a.x < b.x + b.width && b.x < a.x + a.width
        && a.y < b.y + b.height && b.y < a.y + a.height;
      expect(overlaps, `${a.id} overlaps ${b.id}`).toBe(false);
    }
  }
});

test('does not save configuration on initial render', async ({ page }) => {
  await open(page);
  expect(await writes(page)).toEqual([]);
});

test('pointer drop matches the preview, keeps React state and saves order once', async ({ page }) => {
  await open(page);
  const baseline = await writes(page);
  const order = await expectedOrder(page);
  const original = await layout(page);
  await card(page, 'b').getByRole('button', { name: 'b count 0' }).click();
  await startPointer(page);
  await expect.poll(() => layout(page)).not.toEqual(original);
  const preview = await layout(page);
  expect(await writes(page)).toEqual(baseline);
  await page.mouse.up();
  await expect.poll(() => layout(page)).toEqual(preview);
  await expect(card(page, 'b').getByRole('button', { name: 'b count 1' })).toBeVisible();
  await expect.poll(async () => (await cache(page)).order).toEqual(order);
  expect(await writes(page)).toEqual([...baseline, orderKey]);
});

test('keyboard Escape restores layout and focus without saving', async ({ page }) => {
  await open(page);
  const initial = await layout(page);
  const baseline = await writes(page);
  await startKeyboard(page);
  await expect.poll(() => layout(page)).not.toEqual(initial);
  await page.keyboard.press('Escape');
  await expect.poll(() => layout(page)).toEqual(initial);
  await expect(handle(page, 'b')).toBeFocused();
  await expect(handle(page, 'b')).not.toHaveAttribute('aria-pressed', 'true');
  expect(await writes(page)).toEqual(baseline);
});

test('keyboard drop matches the preview and saves the reordered input once', async ({ page }) => {
  await open(page);
  const initial = await layout(page);
  const baseline = await writes(page);
  const order = await expectedOrder(page);
  await startKeyboard(page);
  await expect.poll(() => layout(page)).not.toEqual(initial);
  const preview = await layout(page);
  expect(await writes(page)).toEqual(baseline);
  await page.keyboard.press('Enter');
  await expect(handle(page, 'b')).toBeFocused();
  await expect.poll(() => layout(page)).toEqual(preview);
  await expect.poll(async () => (await cache(page)).order).toEqual(order);
  expect(await writes(page)).toEqual([...baseline, orderKey]);
});

test('desktop round trip cancels a held pointer drag without writing', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.endsWith('desktop'), 'Desktop-start scenario');
  await open(page);
  const baseline = await writes(page);
  const initial = await layout(page);
  await startPointer(page);
  await expect.poll(() => layout(page)).not.toEqual(initial);
  await page.setViewportSize(mobile);
  await expect.poll(() => columnCount(page)).toBe(1);
  await expect(handle(page, 'b')).not.toHaveAttribute('aria-pressed', 'true');
  await page.setViewportSize(desktop);
  await expect.poll(() => layout(page)).toEqual(initial);
  await page.mouse.up();
  expect(await writes(page)).toEqual(baseline);
});

test('explicit resize and reorder restore canonical spans and order after reload', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name.endsWith('mobile'), 'The stock resize picker is hidden on narrow containers');
  await open(page);
  const baseline = await writes(page);
  await card(page, 'c').locator('button[aria-haspopup="menu"]').click();
  await page.getByRole('gridcell', { name: 'Set span to 2 columns by 3 rows' }).click();
  await expect.poll(async () => (await cache(page)).sizes?.c).toEqual({ spanCols: 2, spanRows: 3 });
  const order = await expectedOrder(page);
  await startKeyboard(page);
  await expect.poll(async () => (await layout(page))[0]?.id).toBe('b');
  const preview = await layout(page);
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await cache(page)).order).toEqual(order);
  expect(await writes(page)).toEqual([...baseline, sizesKey, orderKey]);
  await page.reload();
  await expect.poll(() => layout(page)).toEqual(preview);
  await expect.poll(() => cache(page)).toMatchObject({ order, sizes: { c: { spanCols: 2, spanRows: 3 } } });
  expect(await writes(page)).toEqual([]);
});

test('scrolls both nested containers without saving', async ({ page, browserName }, testInfo) => {
  await open(page, '?nested');
  const baseline = await writes(page);
  const inner = page.getByTestId('dashboard-inner-scroll');
  const outer = page.getByTestId('dashboard-outer-scroll');
  if (browserName === 'webkit' && !testInfo.project.name.endsWith('desktop')) {
    // Mobile WebKit rejects mouse.wheel. Exercise its native keyboard scrolling.
    await inner.focus();
    await page.keyboard.press('PageDown');
    await expect.poll(() => inner.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
    await outer.focus();
    await page.keyboard.press('PageDown');
  } else {
    const innerPoint = await point(inner, 50);
    await page.mouse.move(innerPoint.x, innerPoint.y);
    await page.mouse.wheel(0, 130);
    await expect.poll(() => inner.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
    const innerHeight = await inner.evaluate((node) => node.getBoundingClientRect().height);
    const outerPoint = await point(outer, innerHeight + 20);
    await page.mouse.move(outerPoint.x, outerPoint.y);
    await page.mouse.wheel(0, 140);
  }
  await expect.poll(() => outer.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
  expect(await writes(page)).toEqual(baseline);
});

test('trusted touch drag inside nested scrolling keeps preview/drop parity', async ({ page, browserName }, testInfo) => {
  test.skip(browserName === 'webkit', 'Playwright WebKit exposes native tap only and cannot use Chromium CDP touch movement');
  test.skip(testInfo.project.name.endsWith('desktop'), 'Touch-enabled viewport only');
  await open(page, '?nested');
  const initial = await layout(page);
  const order = await expectedOrder(page);
  const baseline = await writes(page);
  const client = await page.context().newCDPSession(page);
  await expect(handle(page, 'b').locator('svg')).toBeVisible();
  await handle(page, 'b').evaluate((node) => node.addEventListener('pointerdown', (event) => {
    node.setAttribute('data-touch-trusted', String(
      event instanceof PointerEvent && event.isTrusted && event.pointerType === 'touch',
    ));
  }, { once: true }));
  const from = await point(handle(page, 'b'));
  const to = await point(card(page, 'a'), 20);
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
  await expect(handle(page, 'b')).toHaveAttribute('data-touch-trusted', 'true');
  await touchMove(client, from, to);
  await expect.poll(() => layout(page)).not.toEqual(initial);
  const preview = await layout(page);
  expect(await writes(page)).toEqual(baseline);
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect.poll(() => layout(page)).toEqual(preview);
  await expect.poll(async () => (await cache(page)).order).toEqual(order);
  expect(await writes(page)).toEqual([...baseline, orderKey]);
});

test('touch swipe scrolls the inner container without starting a drag', async ({ page, browserName }, testInfo) => {
  test.skip(browserName === 'webkit', 'Playwright WebKit exposes native tap only and cannot use Chromium CDP touch movement');
  test.skip(testInfo.project.name.endsWith('desktop'), 'Touch-enabled viewport only');
  await open(page, '?nested');
  const baseline = await writes(page);
  const inner = page.getByTestId('dashboard-inner-scroll');
  const origin = await point(inner);
  const client = await page.context().newCDPSession(page);
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [origin] });
  await touchMove(client, origin, { x: origin.x, y: origin.y - 140 });
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect.poll(() => inner.evaluate((node) => node.scrollTop)).toBeGreaterThan(0);
  await expect(handle(page, 'b')).not.toHaveAttribute('aria-pressed', 'true');
  expect(await writes(page)).toEqual(baseline);
});

test('classic layout uses auto flow and reorders by keyboard', async ({ page }, testInfo) => {
  await open(page, '?mode=classic');
  const before = await layout(page);
  expect(before.map(({ id }) => id)).toEqual(ids);
  expect(before.every(({ row, column }) => row === 'auto' && column === 'auto')).toBe(true);
  expect(await writes(page)).toEqual([]);
  await handle(page, 'b').focus();
  await page.keyboard.press('Space');
  await expect(handle(page, 'b')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press(testInfo.project.name.endsWith('mobile') ? 'ArrowUp' : 'ArrowLeft');
  const destination = page.getByText(/^Draggable item b was moved over droppable area [acde]\.$/);
  await expect(destination).toBeAttached();
  await page.keyboard.press('Enter');
  const dropped = page.getByText(/^Draggable item b was dropped over droppable area [acde]$/);
  await expect(dropped).toBeAttached();
  const target = (await dropped.textContent())?.match(/[acde]$/)?.[0];
  if (!target) throw new Error('dnd-kit did not announce the classic drop target');
  const order = ids.filter((id) => id !== 'b');
  order.splice(ids.indexOf(target), 0, 'b');
  await expect.poll(async () => (await layout(page)).map(({ id }) => id)).toEqual(order);
  await expect(handle(page, 'b')).toBeFocused();
  await expect.poll(() => cache(page, 'classic')).toEqual({ sizes: undefined, order });
  expect(await writes(page)).toEqual([classicOrderKey]);
  await testInfo.attach('classic-order', {
    body: JSON.stringify({ target, order }),
    contentType: 'application/json',
  });
});
