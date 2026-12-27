// SiteMegaMenu localization architecture tests.
// Verifies the required `siteMegaMenu` namespace across all global locale
// bundles and the runtime behavior of DefaultLocalizationProvider /
// LocalizationProvider for this namespace (switching, overrides, fallback).
import { describe, expect, it } from 'vitest';
import { en } from './defaults/en';
import { DefaultLocalizationProvider } from './DefaultLocalizationProvider';
import type { ILibraryStrings } from './ILibraryStrings';

import { ar } from './defaults/ar';
import { az } from './defaults/az';
import { bg } from './defaults/bg';
import { bs } from './defaults/bs';
import { ca } from './defaults/ca';
import { cs } from './defaults/cs';
import { cy } from './defaults/cy';
import { da } from './defaults/da';
import { de } from './defaults/de';
import { el } from './defaults/el';
import { es } from './defaults/es';
import { et } from './defaults/et';
import { eu } from './defaults/eu';
import { fi } from './defaults/fi';
import { fr } from './defaults/fr';
import { ga } from './defaults/ga';
import { gl } from './defaults/gl';
import { he } from './defaults/he';
import { hi } from './defaults/hi';
import { hr } from './defaults/hr';
import { hu } from './defaults/hu';
import { id } from './defaults/id';
import { it as itBundle } from './defaults/it';
import { ja } from './defaults/ja';
import { kk } from './defaults/kk';
import { ko } from './defaults/ko';
import { lt } from './defaults/lt';
import { lv } from './defaults/lv';
import { mk } from './defaults/mk';
import { ms } from './defaults/ms';
import { nb } from './defaults/nb';
import { nl } from './defaults/nl';
import { pl } from './defaults/pl';
import { pt } from './defaults/pt';
import { ro } from './defaults/ro';
import { ru } from './defaults/ru';
import { sk } from './defaults/sk';
import { sl } from './defaults/sl';
import { sr } from './defaults/sr';
import { sv } from './defaults/sv';
import { th } from './defaults/th';
import { tr } from './defaults/tr';
import { uk } from './defaults/uk';
import { vi } from './defaults/vi';
import { zh } from './defaults/zh';

const BUNDLES: Record<string, ILibraryStrings> = {
  ar, az, bg, bs, ca, cs, cy, da, de, el, en: en as ILibraryStrings, es, et, eu, fi, fr, ga,
  gl, he, hi, hr, hu, id, it: itBundle, ja, kk, ko, lt, lv, mk, ms, nb, nl, pl, pt, ro, ru,
  sk, sl, sr, sv, th, tr, uk, vi, zh,
};

const EN_KEYS = Object.keys(en.siteMegaMenu);

describe('siteMegaMenu locale bundles', () => {
  it('covers all 46 locales', () => {
    expect(Object.keys(BUNDLES)).toHaveLength(46);
  });

  it.each(Object.keys(BUNDLES))('%s carries the complete siteMegaMenu namespace', (locale) => {
    const bundle = BUNDLES[locale].siteMegaMenu;
    expect(bundle).toBeDefined();
    // Key-for-key parity with the English contract (the provider merge would
    // otherwise mask keys missing from an individual bundle).
    expect(Object.keys(bundle).sort()).toEqual([...EN_KEYS].sort());
    for (const key of EN_KEYS) {
      expect(typeof bundle[key as keyof typeof bundle]).toBe('string');
      expect((bundle[key as keyof typeof bundle] as string).trim().length).toBeGreaterThan(0);
    }
  });

  it('keeps product/proper names untranslated', () => {
    for (const [locale, bundle] of Object.entries(BUNDLES)) {
      expect(bundle.siteMegaMenu.Title, locale).toBe('SharePointMegaMenuApplicationCustomizer');
      expect(bundle.siteMegaMenu.WorkspaceMenuVivaDashboardActionLabel, locale).toBe('Viva Dashboard');
    }
  });
});

describe('siteMegaMenu provider behavior', () => {
  it('resolves Portuguese strings from the pt bundle', async () => {
    const provider = new DefaultLocalizationProvider('pt-PT');
    await provider.loadBundle('pt-PT');
    const strings = provider.getStrings().siteMegaMenu;
    expect(strings.WorkspaceMenuSaveLabel).toBe('Guardar menu');
    expect(strings.WorkspaceMenuMoreLabel).toBe('Mais');
    expect(strings.WorkspaceMenuLoadingMenuLabel).toBe('A carregar o menu');
  });

  it('resolves French strings from the fr bundle', async () => {
    const provider = new DefaultLocalizationProvider('fr');
    await provider.loadBundle('fr');
    const strings = provider.getStrings().siteMegaMenu;
    expect(strings.WorkspaceMenuSaveLabel).toBe(BUNDLES.fr.siteMegaMenu.WorkspaceMenuSaveLabel);
    expect(strings.WorkspaceMenuSaveLabel).not.toBe(en.siteMegaMenu.WorkspaceMenuSaveLabel);
  });

  it('falls back to English for locales without a bundle', async () => {
    const provider = new DefaultLocalizationProvider('xx');
    await provider.loadBundle('xx');
    expect(provider.getStrings().siteMegaMenu).toEqual(en.siteMegaMenu);
  });

  it('applies explicit overrides on top of the active locale', async () => {
    const provider = new DefaultLocalizationProvider('pt');
    await provider.loadBundle('pt');
    provider.setOverrides({
      siteMegaMenu: { ...pt.siteMegaMenu, WorkspaceMenuSaveLabel: 'Salvar menu' },
    });
    expect(provider.getStrings().siteMegaMenu.WorkspaceMenuSaveLabel).toBe('Salvar menu');
    // Untouched keys keep the locale translation.
    expect(provider.getStrings().siteMegaMenu.WorkspaceMenuCancelLabel).toBe('Cancelar');
  });

  it('switches language at runtime without losing other namespaces', async () => {
    const provider = new DefaultLocalizationProvider('en');
    expect(provider.getStrings().siteMegaMenu.WorkspaceMenuSaveLabel).toBe('Save menu');

    await provider.setLocale('pt');
    expect(provider.getStrings().siteMegaMenu.WorkspaceMenuSaveLabel).toBe('Guardar menu');
    expect(provider.getStrings().common.cancel).toBe(BUNDLES.pt.common.cancel);

    await provider.setLocale('fr');
    expect(provider.getStrings().siteMegaMenu.WorkspaceMenuSaveLabel).toBe(
      BUNDLES.fr.siteMegaMenu.WorkspaceMenuSaveLabel,
    );

    await provider.setLocale('en');
    expect(provider.getStrings().siteMegaMenu.WorkspaceMenuSaveLabel).toBe('Save menu');
  });
});