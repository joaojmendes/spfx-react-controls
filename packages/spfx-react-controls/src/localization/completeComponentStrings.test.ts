import { describe, expect, it } from 'vitest';
import { DefaultLocalizationProvider } from './DefaultLocalizationProvider';

const AVAILABLE_LOCALES = [
  'ar', 'az', 'bg', 'bs', 'ca', 'cs', 'cy', 'da', 'de', 'el', 'en', 'es',
  'et', 'eu', 'fi', 'fr', 'ga', 'gl', 'he', 'hi', 'hr', 'hu', 'id', 'it',
  'ja', 'kk', 'ko', 'lt', 'lv', 'mk', 'ms', 'nb', 'nl', 'pl', 'pt', 'ro',
  'ru', 'sk', 'sl', 'sr', 'sv', 'th', 'tr', 'uk', 'vi', 'zh',
] as const;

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
    expect(strings.progress?.overallProgress).toBeTruthy();
    expect(strings.placeholder?.configure).toBeTruthy();
    expect(strings.placeholder?.notConfigured).toBeTruthy();
    expect(strings.locationPicker?.placeholder).toBeTruthy();
    expect(strings.peoplePicker?.placeholder).toBeTruthy();
    expect(strings.survey?.ariaLabel).toBeTruthy();
    expect(strings.richTextEditorCrop?.title).toBeTruthy();
    expect(strings.spFilePicker?.selectFile).toBeTruthy();
  });

  it.each(AVAILABLE_LOCALES)('provides the CallToActionGroup editor strings for %s', async (locale) => {
    const provider = new DefaultLocalizationProvider(locale);
    await provider.loadBundle(locale);
    const strings = provider.getStrings();

    expect(strings.callToActionGroup?.add).toBeTruthy();
    expect(strings.callToActionGroup?.url).toBeTruthy();
    expect(strings.callToActionGroup?.invalidUrl).toBeTruthy();
    expect(strings.callToActionGroup?.destinationRequired).toBeTruthy();
    expect(strings.callToActionGroup?.duplicate).toBeTruthy();
    expect(strings.callToActionGroup?.dragHandle).toBeTruthy();
    expect(strings.callToActionGroup?.preview).toBeTruthy();
  });

  it('keeps explicit locale translations ahead of generated completion', async () => {
    const provider = new DefaultLocalizationProvider('pt');
    await provider.loadBundle('pt');

    expect(provider.getStrings().photoAlbum?.album).toBe('Álbum de fotografias');
    expect(provider.getStrings().spFilePicker?.selectFile).toBe('Selecionar um ficheiro');
    expect(provider.getStrings().peoplePicker?.placeholder).toBe('Pesquisar…');
    expect(provider.getStrings().peoplePicker?.retry).toBe('Tentar novamente');
    expect(provider.getStrings().progress?.overallProgress).toBe('Progresso geral');
    expect(provider.getStrings().progress?.actionLabel).toBe('Ação {0} de {1}: {2}');
  });

  it('uses the Swedish retry label in ItemPicker and PeoplePicker', async () => {
    const provider = new DefaultLocalizationProvider('sv');
    await provider.loadBundle('sv');

    const strings = provider.getStrings();
    expect(strings.itemPicker?.retry).toBe('Försök igen');
    expect(strings.peoplePicker?.retry).toBe('Försök igen');
  });
});
