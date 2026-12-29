// @vitest-environment happy-dom

// SM2B test determinism: pins the shared Iconify test fixture registered via
// vitest `setupFiles`. The fixture must serve every Iconify host request from
// the deterministic local collections — no external DNS/network access — and
// must leave non-Iconify fetches untouched for the real implementation.

import { afterEach, describe, expect, it } from 'vitest';
import {
  getIconifyTestCalls,
  isIconifyTestUrl,
  resetIconifyTestCalls,
} from './iconify-test-fixture';

const ICONIFY_SEARCH_URL = 'https://api.iconify.design/search?query=home';
const ICONIFY_COLLECTION_URL = 'https://api.iconify.design/collection?prefix=fluent';
const ICONIFY_ICON_URL =
  'https://api.iconify.design/fluent.json?icons=home-20-regular&format=json';
const NON_ICONIFY_URL = 'data:application/json,{"ok":true}';

afterEach(() => {
  resetIconifyTestCalls();
});

describe('iconify-test-fixture', () => {
  it('answers Iconify host requests deterministically without external access', async () => {
    expect(isIconifyTestUrl(ICONIFY_SEARCH_URL)).toBe(true);
    expect(isIconifyTestUrl(NON_ICONIFY_URL)).toBe(false);

    const search = await fetch(ICONIFY_SEARCH_URL);
    expect(search.status).toBe(200);
    await expect(search.json()).resolves.toEqual({ icons: [], total: 0 });

    const collection = await fetch(ICONIFY_COLLECTION_URL);
    expect(collection.status).toBe(200);
    await expect(collection.json()).resolves.toEqual({
      prefix: '',
      total: 0,
      categories: {},
      uncategorized: [],
    });

    const icons = await fetch(ICONIFY_ICON_URL);
    expect(icons.status).toBe(200);
    const payload = await icons.json() as { prefix: string; icons: Record<string, { body: string }> };
    expect(payload.prefix).toBe('fluent');
    expect(Object.keys(payload.icons)).toEqual(['home-20-regular']);
    expect(payload.icons['home-20-regular'].body).toContain('<rect');

    expect(getIconifyTestCalls()).toEqual([
      ICONIFY_SEARCH_URL,
      ICONIFY_COLLECTION_URL,
      ICONIFY_ICON_URL,
    ]);
  });

  it('forwards non-Iconify requests to the real fetch without recording them', async () => {
    // A data: URL bypasses the interceptor entirely: the real fetch serves
    // it and nothing is recorded, proving the interceptor only claims
    // Iconify hosts and leaves every other request untouched.
    const response = await fetch(NON_ICONIFY_URL);
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true });
    expect(getIconifyTestCalls()).toHaveLength(0);
  });
});