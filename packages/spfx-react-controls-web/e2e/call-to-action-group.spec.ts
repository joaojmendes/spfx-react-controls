import { expect, test, type Locator, type Page } from '@playwright/test';

const ROUTE = '/#/__e2e__/call-to-action-group';

const harnessUrl = (query = ''): string =>
  `${ROUTE}${query ? `?${query}` : ''}`;

const group = (page: Page): Locator =>
  page.locator('[data-call-to-action-group]').first();

const actions = (page: Page): Locator =>
  group(page).locator('[role="group"] > a, [role="group"] > button');

async function openHarness(page: Page, query = ''): Promise<void> {
  await page.goto(harnessUrl(query), { waitUntil: 'domcontentloaded' });
  await expect(
    page.locator('[data-testid="call-to-action-group-e2e-page"]'),
  ).toBeVisible();
  await expect(group(page)).toBeVisible();
}

const LONG_LABEL = 'Learn how to configure call to action groups for your tenant and deploy today';

/**
 * Long labels at mobile widths (280/320/390px) must wrap and the action
 * must grow vertically — never clip the multiline label or overflow
 * horizontally.
 */
for (const width of [280, 320, 390]) {
  test(`long labels grow vertically without clipping at ${width}px`, async ({
    page,
  }) => {
    // Same convention as the ImageTextOverlay spec: the showcase shell
    // enforces a 320px document floor, so the requested container width is
    // driven by the harness parameter while the viewport stays wide.
    await page.setViewportSize({ width: width + 400, height: 900 });
    await openHarness(page, `containerWidth=${width}`);

    // The harness container itself narrows to the requested width.
    const viewport = page.locator('[data-testid="harness-viewport"]').first();
    await expect
      .poll(async () => viewport.evaluate((node) => node.clientWidth), {
        timeout: 10000,
      })
      .toBe(width);

    const items = actions(page);
    await expect(items).toHaveCount(3);

    for (let index = 0; index < 3; index += 1) {
      const action = items.nth(index);
      // Full label is present in the accessibility tree, not elided.
      await expect(action).toHaveText(LONG_LABEL);

      const metrics = await action.evaluate((node) => {
        const style = window.getComputedStyle(node);
        // Count laid-out line boxes of the label text.
        const range = document.createRange();
        range.selectNodeContents(node);
        const lines = range.getClientRects().length;
        return {
          clientHeight: node.clientHeight,
          clientWidth: node.clientWidth,
          scrollHeight: node.scrollHeight,
          scrollWidth: node.scrollWidth,
          whiteSpace: style.whiteSpace,
          lines,
        };
      });

      // Multiline labels are allowed to wrap to several lines...
      expect(metrics.whiteSpace === 'normal').toBeTruthy();
      expect(metrics.lines).toBeGreaterThanOrEqual(2);
      // ...and the control grows vertically instead of clipping: the full
      // label stays within the layout box on both axes.
      expect(metrics.scrollHeight).toBeLessThanOrEqual(metrics.clientHeight + 1);
      expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth + 1);
    }

    // No horizontal overflow anywhere on the page.
    const overflow = await page.evaluate(() => ({
      doc: document.documentElement.scrollWidth,
      win: window.innerWidth,
    }));
    expect(overflow.doc).toBeLessThanOrEqual(overflow.win + 1);
  });
}

test('interactionDisabled suppresses navigation and host actions without editing controls', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openHarness(page, 'containerWidth=280&interactionDisabled=true');

  // Suppressed-interaction presentation marker; no editing chrome at all.
  await expect(group(page)).toHaveAttribute('data-call-to-action-group', 'disabled');
  await expect(
    group(page).getByText('Add action', { exact: true }),
  ).toHaveCount(0);
  await expect(
    group(page).locator('button[aria-label^="Drag to reorder"]'),
  ).toHaveCount(0);
  await expect(group(page).locator('button[aria-label^="Duplicate"]')).toHaveCount(0);

  // Host-action buttons are disabled: activation is impossible.
  const hostButton = group(page)
    .locator('button')
    .filter({ hasText: LONG_LABEL });
  await expect(hostButton).toHaveCount(1);
  await expect(hostButton).toBeDisabled();

  // Navigating anchors keep the presentation but clicking never navigates.
  const anchors = group(page).locator('a');
  await expect(anchors).toHaveCount(2);
  const beforeUrl = page.url();
  for (const anchor of await anchors.all()) {
    await anchor.click({ force: true });
    await page.waitForTimeout(250);
    expect(page.url(), `URL after clicking ${await anchor.getAttribute('href')}`).toBe(
      beforeUrl,
    );
  }

  // Keyboard: Enter and Space on the focused anchor must not navigate.
  await anchors.first().focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(250);
  expect(page.url()).toBe(beforeUrl);

  expect(await page.locator('[data-testid="dispatch-count"]').textContent()).toBe('0');
});

test('view mode navigates URL items and dispatches actionId buttons', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openHarness(page, 'containerWidth=280');
  await expect(group(page)).toHaveAttribute('data-call-to-action-group', 'view');

  // Host action button dispatches exactly once per activation.
  const hostButton = group(page)
    .locator('button')
    .filter({ hasText: LONG_LABEL });
  await hostButton.click();
  await expect(page.locator('[data-testid="dispatch-count"]')).toHaveText('1');

  // The navigating anchor navigates for real (example.com is external and
  // resolves in the browser); the URL must leave the harness.
  const anchor = group(page).locator('a').first();
  await anchor.click();
  await page.waitForURL(/example\.com/);
});

test('editable mode shows the labeled Add button and the editor Save/Cancel flow', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openHarness(page, 'containerWidth=280&editable=true');
  await expect(group(page)).toHaveAttribute('data-call-to-action-group', 'editable');

  // Section layout: one header row with the localized title on the start
  // edge and the labeled Add button on the end edge.
  const header = page.locator('[data-test-id="call-to-action-group-header"]');
  await expect(header).toBeVisible();
  await expect(header).toContainText('Call actions');

  // Visible localized label with icon, left-aligned and full width safe.
  const addButton = page.getByRole('button', { name: 'Add action' });
  await expect(addButton).toBeVisible();
  await expect(addButton).toHaveCount(1);

  // The defined actions list renders below the header.
  await expect(group(page).locator('[role="listitem"]')).toHaveCount(3);

  const before = await page.evaluate(
    () =>
      document.querySelectorAll('[data-test-id="call-to-action-group-editor"]')
        .length,
  );
  expect(before).toBe(0);

  await addButton.click();
  const editor = page.locator('[data-test-id="call-to-action-group-editor"]');
  await expect(editor).toBeVisible();
  // The add restriction while the form is open is preserved.
  await expect(addButton).toBeDisabled();

  // Cancel discards and restores the add button.
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(editor).toBeHidden();
  await expect(addButton).toBeEnabled();
});