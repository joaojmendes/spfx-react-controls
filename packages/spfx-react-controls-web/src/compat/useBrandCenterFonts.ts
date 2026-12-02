interface BrandCenterFont {
  name: string;
  isDefault?: boolean;
}

interface BrandCenterFontOptions {
  fonts?: BrandCenterFont[];
}

export const useBrandCenterFonts = (options: BrandCenterFontOptions = {}) => {
  const fonts = options.fonts ?? [];

  return {
    fonts,
    fontFamilyNames: fonts.map((font) => font.name),
    defaultFont: fonts.find((font) => font.isDefault),
    loading: false,
    error: undefined,
    isBrandCenterAvailable: fonts.length > 0,
    refresh: async (): Promise<void> => undefined,
  };
};