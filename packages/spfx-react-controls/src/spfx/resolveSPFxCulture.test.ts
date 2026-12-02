import { describe, expect, it } from 'vitest';
import { resolveSPFxCulture } from './resolveSPFxCulture';

describe('resolveSPFxCulture', () => {
  it('follows the SharePoint UI culture when no override is supplied', () => {
    const culture = resolveSPFxCulture({
      currentCultureName: 'pt-PT',
      currentUICultureName: 'pt-PT',
      isRightToLeft: false,
    });

    expect(culture.locale).toBe('pt-PT');
    expect(culture.culture).toBe('pt-PT');
    expect(culture.isRtl).toBe(false);
  });

  it('prefers the UI culture over the formatting culture', () => {
    const culture = resolveSPFxCulture({
      currentCultureName: 'en-US',
      currentUICultureName: 'fr-FR',
      isRightToLeft: false,
    });

    expect(culture.locale).toBe('fr-FR');
    expect(culture.culture).toBe('en-US');
  });

  it('lets an explicit locale override win over the page context culture', () => {
    const culture = resolveSPFxCulture(
      {
        currentCultureName: 'en-US',
        currentUICultureName: 'en-US',
        isRightToLeft: false,
      },
      'de-DE',
    );

    expect(culture.locale).toBe('de-DE');
  });

  it('honours the SharePoint right-to-left flag', () => {
    const culture = resolveSPFxCulture({
      currentCultureName: 'ar-SA',
      currentUICultureName: 'ar-SA',
      isRightToLeft: true,
    });

    expect(culture.isRtl).toBe(true);
  });

  it('derives right-to-left from the locale when the flag is missing', () => {
    const culture = resolveSPFxCulture({
      currentCultureName: 'he-IL',
      currentUICultureName: 'he-IL',
    });

    expect(culture.isRtl).toBe(true);
  });

  it('falls back to the browser language when no culture info is available', () => {
    const culture = resolveSPFxCulture(undefined);

    expect(culture.locale).toBeTruthy();
    expect(culture.culture).toBe(culture.locale);
  });
});
