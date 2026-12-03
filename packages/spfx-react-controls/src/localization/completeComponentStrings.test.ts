import { describe, expect, it } from 'vitest';
import { DefaultLocalizationProvider } from './DefaultLocalizationProvider';
import * as bundles from './defaults';

const AVAILABLE_LOCALES = [
  'ar', 'az', 'bg', 'bs', 'ca', 'cs', 'cy', 'da', 'de', 'el', 'en', 'es',
  'et', 'eu', 'fi', 'fr', 'ga', 'gl', 'he', 'hi', 'hr', 'hu', 'id', 'it',
  'ja', 'kk', 'ko', 'lt', 'lv', 'mk', 'ms', 'nb', 'nl', 'pl', 'pt', 'ro',
  'ru', 'sk', 'sl', 'sr', 'sv', 'th', 'tr', 'uk', 'vi', 'zh',
] as const;

describe('Progress localization', () => {
  it.each(AVAILABLE_LOCALES)('defines every Progress label in the %s bundle', async (locale) => {
    const { progress } = bundles[locale];
    const nonBlank = expect.stringMatching(/\S/);
    expect(progress).toEqual({
      overallProgress: nonBlank,
      actions: nonBlank,
      pending: nonBlank,
      running: nonBlank,
      succeeded: nonBlank,
      failed: nonBlank,
      completedWithErrors: nonBlank,
    });

    const provider = new DefaultLocalizationProvider(locale);
    await provider.loadBundle(locale);
    expect(provider.getComponentStrings('progress')).toEqual(progress);
  });
});

describe('completeComponentStrings', () => {
  it.each(AVAILABLE_LOCALES)('provides the new control namespaces for %s', async (locale) => {
    const provider = new DefaultLocalizationProvider(locale);
    await provider.loadBundle(locale);
    const strings = provider.getStrings();

    expect(strings.photoAlbum?.album).toBeTruthy();
    expect(strings.pdfViewer?.viewer).toBeTruthy();
    expect(strings.qrCode?.code).toBeTruthy();
    expect(strings.detailsList?.list).toBeTruthy();
    expect(strings.textControl?.bold).toBeTruthy();
    expect(strings.heatMap?.ariaLabel).toBeTruthy();
    expect(strings.locationPicker?.placeholder).toBeTruthy();
    expect(strings.survey?.ariaLabel).toBeTruthy();
    expect(strings.richTextEditorCrop?.title).toBeTruthy();
    expect(strings.spFilePicker?.selectFile).toBeTruthy();
  });

  it('keeps explicit locale translations ahead of generated completion', async () => {
    const provider = new DefaultLocalizationProvider('pt');
    await provider.loadBundle('pt');

    expect(provider.getStrings().photoAlbum?.album).toBe('Álbum de fotografias');
    expect(provider.getStrings().spFilePicker?.selectFile).toBe('Selecionar um ficheiro');
  });
});
