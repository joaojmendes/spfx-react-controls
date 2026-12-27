import { expect, test, type Locator, type Page } from '@playwright/test';

const ROUTE = '/#/themepicker';

const pickerByPlaceholder = (page: Page, placeholder: string, nth = 0): Locator =>
  page.locator(`input[placeholder="${placeholder}"]`).nth(nth);

/** Opens a picker dropdown the same way keyboard/pointer users do. */
async function openPicker(page: Page, picker: Locator): Promise<void> {
  await picker.click();
}

async function gotoShowcase(page: Page): Promise<void> {
  await page.goto(ROUTE, { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'ThemePicker' }).first()).toBeVisible();
}

/**
 * The showcase renders both samples at the mobile acceptance width; the
 * pickers must stay usable and the dropdown must remain reachable.
 */
test('basic picker lists sources, catalog families and custom groups', async ({ page }) => {
  await gotoShowcase(page);
  const basic = pickerByPlaceholder(page, 'Search themes…');
  await expect(basic).toBeVisible();

  await openPicker(page, basic);
  // The two non-catalog sources are offered.
  await expect(page.getByRole('option', { name: /Follow SharePoint/ }).first()).toBeVisible();
  await expect(page.getByRole('option', { name: /Fluent default/ }).first()).toBeVisible();
  // A curated family option is reachable by search.
  await basic.fill('forest');
  await expect(
    page.getByRole('option', { name: /Forest/ }).first(),
  ).toBeVisible();
});

test('selecting a preset updates the selection summary', async ({ page }) => {
  await gotoShowcase(page);
  const basic = pickerByPlaceholder(page, 'Search themes…');
  await openPicker(page, basic);
  await basic.fill('nordic');
  await page.getByRole('option', { name: /Nordic/ }).first().click();
  await expect(page.getByText(/Selected: preset\/nordic/)).toBeVisible();
});

test('custom themes sample exposes provided and custom groups and clearing', async ({ page }) => {
  await gotoShowcase(page);
  const custom = pickerByPlaceholder(page, 'Search themes…', 1);
  await expect(custom).toBeVisible();

  await openPicker(page, custom);
  await expect(page.getByText('Custom themes').first()).toBeVisible();
  await custom.fill('corporate');
  await page.getByRole('option', { name: /Corporate Blue/ }).first().click();
  await expect(page.getByText(/"source":"preset","themeId":"corp-blue"/)).toBeVisible();

  // allowClear: dismissing this picker's own selected tag emits undefined.
  const selectedTags = page.locator('[role="listbox"][aria-label="Selected items"]');
  const dismiss = selectedTags
    .nth(1)
    .locator('[class*="Tag__dismissIcon"]')
    .first();
  await expect(dismiss).toBeVisible();
  await dismiss.click();
  await expect(page.getByText('Selected: none')).toBeVisible();
});

test('picker input is keyboard reachable and labeled', async ({ page }) => {
  await gotoShowcase(page);
  const basic = pickerByPlaceholder(page, 'Search themes…');
  await basic.focus();
  await expect(basic).toHaveAttribute('aria-label', 'Theme');
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('option').first()).toBeVisible();
});