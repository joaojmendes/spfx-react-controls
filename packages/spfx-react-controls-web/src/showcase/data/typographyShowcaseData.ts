/*     Typography Showcase — Data & Code Samples     */

/*     Helper data     */

export const sizeTokenMap: Record<string, { token: string; px: string }> = {
  xs:  { token: 'fontSizeBase200', px: '12px' },
  s:   { token: 'fontSizeBase300', px: '14px' },
  m:   { token: 'fontSizeBase400', px: '16px' },
  l:   { token: 'fontSizeBase500', px: '20px' },
  xl:  { token: 'fontSizeBase600', px: '24px' },
  xxl: { token: 'fontSizeHero700', px: '28px' },
};

export const sizeSamples: { size: 'xs' | 's' | 'm' | 'l' | 'xl' | 'xxl'; label: string }[] = [
  { size: 'xxl', label: 'Extra Extra Large' },
  { size: 'xl', label: 'Extra Large' },
  { size: 'l', label: 'Large' },
  { size: 'm', label: 'Medium (default)' },
  { size: 's', label: 'Small' },
  { size: 'xs', label: 'Extra Small' },
];

/*     Code Samples     */

export const typographySizesCode = `import { TypographyControl, Stack } from '@spteck/spfx-react-controls';
import { Badge, tokens } from '@fluentui/react-components';

const sizeTokenMap = {
  xs: { px: '12px' }, s: { px: '14px' }, m: { px: '16px' },
  l: { px: '20px' }, xl: { px: '24px' }, xxl: { px: '28px' },
};

const sizes = [
  { size: 'xxl', label: 'Extra Extra Large', fontWeight: 'bold' },
  { size: 'xl', label: 'Extra Large', fontWeight: 'semibold' },
  { size: 'l', label: 'Large', fontWeight: 'regular' },
  { size: 'm', label: 'Medium (default)', fontWeight: 'regular' },
  { size: 's', label: 'Small', fontWeight: 'regular' },
  { size: 'xs', label: 'Extra Small', fontWeight: 'regular' },
];

<Stack direction="vertical" gap="l">
  {sizes.map(({ size, label, fontWeight }) => (
    <Stack key={size} direction="horizontal" gap="l" alignItems="baseline">
      <TypographyControl fontSize={size} fontWeight={fontWeight} block>
        {label}
      </TypographyControl>
      <Badge appearance="outline" size="small" color="informative">
        {size} — {sizeTokenMap[size].px}
      </Badge>
    </Stack>
  ))}
</Stack>`;

export const fontWeightsCode = `import { TypographyControl, Stack } from '@spteck/spfx-react-controls';
import { Badge } from '@fluentui/react-components';

<Stack direction="vertical" gap="m">
  <Stack direction="horizontal" gap="l" alignItems="center">
    <TypographyControl fontSize="l" fontWeight="regular" block>Regular weight</TypographyControl>
    <Badge appearance="outline" size="small">fontWeight="regular"</Badge>
  </Stack>
  <Stack direction="horizontal" gap="l" alignItems="center">
    <TypographyControl fontSize="l" fontWeight="semibold" block>Semibold weight</TypographyControl>
    <Badge appearance="outline" size="small">fontWeight="semibold"</Badge>
  </Stack>
  <Stack direction="horizontal" gap="l" alignItems="center">
    <TypographyControl fontSize="l" fontWeight="bold" block>Bold weight</TypographyControl>
    <Badge appearance="outline" size="small">fontWeight="bold"</Badge>
  </Stack>
</Stack>`;

export const truncationCode = `import { TypographyControl, Stack } from '@spteck/spfx-react-controls';
import { Divider, tokens } from '@fluentui/react-components';

<Stack direction="vertical" gap="l" style={{ maxWidth: 480 }}>
  <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
    numberOfLines={'{2}'}:
  </TypographyControl>
  <TypographyControl fontSize="m" numberOfLines={2} block>
    This is a long paragraph that will be truncated after two lines. Lorem ipsum dolor sit amet,
    consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
    Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo
    consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat.
  </TypographyControl>
  <Divider />
  <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
    numberOfLines={'{3}'}:
  </TypographyControl>
  <TypographyControl fontSize="m" numberOfLines={3} block>
    This is a long paragraph that will be truncated after three lines. Lorem ipsum dolor sit amet,
    consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
    Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo
    consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat.
  </TypographyControl>
</Stack>`;

export const semanticHtmlCode = `import { TypographyControl, Stack } from '@spteck/spfx-react-controls';
import { Badge } from '@fluentui/react-components';

<Stack direction="vertical" gap="s">
  <Stack direction="horizontal" gap="l" alignItems="baseline">
    <TypographyControl as="h1" fontSize="xxl" fontWeight="bold" block>Heading 1 (h1)</TypographyControl>
    <Badge appearance="tint" color="brand" size="small">h1 · xxl</Badge>
  </Stack>
  <Stack direction="horizontal" gap="l" alignItems="baseline">
    <TypographyControl as="h2" fontSize="xl" fontWeight="semibold" block>Heading 2 (h2)</TypographyControl>
    <Badge appearance="tint" color="brand" size="small">h2 · xl</Badge>
  </Stack>
  <Stack direction="horizontal" gap="l" alignItems="baseline">
    <TypographyControl as="h3" fontSize="l" fontWeight="semibold" block>Heading 3 (h3)</TypographyControl>
    <Badge appearance="tint" color="brand" size="small">h3 · l</Badge>
  </Stack>
  <Stack direction="horizontal" gap="l" alignItems="baseline">
    <TypographyControl as="p" fontSize="m" block>Paragraph text (p)</TypographyControl>
    <Badge appearance="tint" color="brand" size="small">p · m</Badge>
  </Stack>
  <Stack direction="horizontal" gap="l" alignItems="baseline">
    <TypographyControl as="span" fontSize="s">Inline span (span)</TypographyControl>
    <Badge appearance="tint" color="brand" size="small">span · s</Badge>
  </Stack>
</Stack>`;

export const colorsSpacingCode = `import { TypographyControl, Stack } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

<Stack direction="vertical" gap="m">
  <TypographyControl fontSize="l" color={tokens.colorBrandForeground1} padding="m" block
    style={{ background: tokens.colorNeutralBackground3, borderRadius: 8 }}>
    Brand colored text with padding="m"
  </TypographyControl>
  <TypographyControl fontSize="l" color={tokens.colorPaletteGreenForeground1} padding="m" block
    style={{ background: tokens.colorNeutralBackground3, borderRadius: 8 }}>
    Success colored text
  </TypographyControl>
  <TypographyControl fontSize="l" color={tokens.colorPaletteRedForeground1} padding="m" block
    style={{ background: tokens.colorNeutralBackground3, borderRadius: 8 }}>
    Danger colored text
  </TypographyControl>
  <TypographyControl fontSize="m" color={tokens.colorNeutralForeground3} padding="l" block
    style={{ background: tokens.colorNeutralBackground3, borderRadius: 8 }}>
    Subtle text with larger padding="l"
  </TypographyControl>
</Stack>`;

export const renderLabelCode = `import { RenderLabel, Stack } from '@spteck/spfx-react-controls';

<Stack direction="vertical" gap="m">
  <RenderLabel label="Email Address" isRequired />
  <RenderLabel label="Description" />
  <RenderLabel label="Settings" icon="⚙️" />
</Stack>`;

export const typographyMarkdownRendererCode = `import { MarkdownRenderer, Stack } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

const md = \`
# Welcome

This is **bold** and *italic*.

- List item 1
- List item 2

> A blockquote

\\\`inline code\\\` and a [link](https://example.com).
\`;

<Stack direction="vertical" padding="m"
  style={{ maxWidth: 500, borderRadius: 8, background: tokens.colorNeutralBackground3 }}>
  <MarkdownRenderer content={md} />
</Stack>`;

export const typographySpfxCode = `
import {
  SPFxControlsProvider,
  LocalizationProvider,
  DefaultLocalizationProvider,
  Stack,
  TypographyControl,
  RenderLabel,
  MarkdownRenderer,
} from '@spteck/spfx-react-controls';

export default class ContentWebPart extends BaseClientSideWebPart<{}> {
  public render(): void {
    const appContext = this.context;
    const locale = DefaultLocalizationProvider.detectLocaleFromCulture(
      this.context.pageContext.cultureInfo
    );
    const web = appContext.pageContext?.web;

    const element = (
      <SPFxControlsProvider context={appContext}>
        <LocalizationProvider locale={locale}>
          <Stack direction="vertical" gap="m" padding="m">
            <TypographyControl as="h1" fontSize="xl" fontWeight="bold">
              {web?.title}
            </TypographyControl>
            <RenderLabel label="Site URL" />
            <TypographyControl fontSize="m">{web?.absoluteUrl}</TypographyControl>
            <MarkdownRenderer content={pageMarkdown} />
          </Stack>
        </LocalizationProvider>
      </SPFxControlsProvider>
    );

    ReactDom.render(element, this.domElement);
  }
}`;

/*     Brand Center Fonts — Code Samples     */

export const fontFamilyBasicCode = `import { TypographyControl, Stack } from '@spteck/spfx-react-controls';

{/* Use fontFamily with any CSS font-family value */}
<Stack direction="vertical" gap="m">
  <TypographyControl fontFamily="Georgia, serif" fontSize="l" block>
    Georgia serif text
  </TypographyControl>
  <TypographyControl fontFamily="'Courier New', monospace" fontSize="l" block>
    Courier New monospace text
  </TypographyControl>
  <TypographyControl fontFamily="cursive" fontSize="l" block>
    Cursive text
  </TypographyControl>
</Stack>`;

export const brandCenterLiveDemoCode = `import {
  TypographyControl,
  Stack,
  useBrandCenterFonts,
} from '@spteck/spfx-react-controls';
import type { IBrandCenterFont } from '@spteck/spfx-react-controls';

// Fonts loaded from the SharePoint Brand Center
// (here shown statically for the showcase — in SPFx they are fetched automatically)
const brandFonts: IBrandCenterFont[] = [
  {
    id: 'inter',
    name: 'Inter',
    isDefault: true,
    fontFaces: [
      { url: '...Inter-Thin.woff2',       fontWeight: 100, fontStyle: 'normal' },
      { url: '...Inter-ExtraLight.woff2',  fontWeight: 200, fontStyle: 'normal' },
      { url: '...Inter-Light.woff2',       fontWeight: 300, fontStyle: 'normal' },
      { url: '...Inter-Regular.woff2',     fontWeight: 400, fontStyle: 'normal' },
      { url: '...Inter-Medium.woff2',      fontWeight: 500, fontStyle: 'normal' },
      { url: '...Inter-Bold.woff2',        fontWeight: 700, fontStyle: 'normal' },
      { url: '...Inter-Black.woff2',       fontWeight: 900, fontStyle: 'normal' },
    ],
  },
  {
    id: 'inter-tight',
    name: 'Inter Tight',
    isDefault: false,
    fontFaces: [
      { url: '...InterDisplay-ExtraLight.woff2', fontWeight: 200, fontStyle: 'normal' },
      { url: '...InterDisplay-Bold.woff2',       fontWeight: 700, fontStyle: 'normal' },
      { url: '...InterDisplay-ExtraBold.woff2',  fontWeight: 800, fontStyle: 'normal' },
      { url: '...InterDisplay-Italic.woff2',     fontWeight: 400, fontStyle: 'italic' },
    ],
  },
  {
    id: 'roboto',
    name: 'Roboto',
    isDefault: false,
    fontFaces: [
      { url: '...Roboto-Thin.ttf',       fontWeight: 100, fontStyle: 'normal' },
      { url: '...Roboto-ExtraLight.ttf',  fontWeight: 200, fontStyle: 'normal' },
      { url: '...Roboto-Regular.ttf',     fontWeight: 400, fontStyle: 'normal' },
      { url: '...Roboto-Medium.ttf',      fontWeight: 500, fontStyle: 'normal' },
      { url: '...Roboto-Bold.ttf',        fontWeight: 700, fontStyle: 'normal' },
      { url: '...Roboto-Black.ttf',       fontWeight: 900, fontStyle: 'normal' },
    ],
  },
  {
    id: 'roboto-condensed',
    name: 'Roboto Condensed',
    isDefault: false,
    fontFaces: [
      { url: '...Roboto_SemiCondensed-SemiBold.ttf',   fontWeight: 600, fontStyle: 'normal' },
      { url: '...Roboto_SemiCondensed-Bold.ttf',       fontWeight: 700, fontStyle: 'normal' },
      { url: '...Roboto_SemiCondensed-ExtraBold.ttf',  fontWeight: 800, fontStyle: 'normal' },
      { url: '...Roboto_SemiCondensed-Black.ttf',      fontWeight: 900, fontStyle: 'normal' },
    ],
  },
];

const BrandCenterDemo = () => {
  const { fonts, defaultFont } = useBrandCenterFonts({ fonts: brandFonts });

  return (
    <Stack direction="vertical" gap="l">
      {/* Default font */}
      <TypographyControl fontFamily={defaultFont?.name} fontSize="xxl" fontWeight="bold" block>
        Inter — Bold · xxl
      </TypographyControl>

      {/* All font families */}
      {fonts.map((font) => (
        <TypographyControl key={font.id} fontFamily={font.name} fontSize="l" fontWeight="bold" block>
          {font.name} — Bold · l
        </TypographyControl>
      ))}
    </Stack>
  );
};`;

export const brandCenterFontsCode = `import {
  TypographyControl,
  Stack,
  useBrandCenterFonts,
} from '@spteck/spfx-react-controls';

const BrandFontsDemo = () => {
  // Loads fonts from Brand Center and injects @font-face rules.
  // Uses /_api/SP.BrandCenter/Configuration → Brand Fonts library items.
  // Falls back to Fluent UI 9 defaults when Brand Center is not configured.
  const { fonts, fontFamilyNames, defaultFont, loading, error, isBrandCenterAvailable } =
    useBrandCenterFonts();

  if (loading) return <Spinner label="Loading Brand Center fonts…" />;
  if (error) return <Text>Error: {error}</Text>;

  return (
    <Stack direction="vertical" gap="m">
      {!isBrandCenterAvailable && (
        <Text>Brand Center not configured — using Fluent UI defaults</Text>
      )}

      {/* Use the default font */}
      <TypographyControl fontFamily={defaultFont?.name} fontSize="l" block>
        Organization default font
      </TypographyControl>

      {/* List all available Brand Center fonts */}
      {fonts.map((font) => (
        <TypographyControl key={font.id} fontFamily={font.name} fontSize="l" block>
          {font.name} — sample text
        </TypographyControl>
      ))}
    </Stack>
  );
};`;

export const brandCenterFontsStaticCode = `import {
  TypographyControl,
  Stack,
  useBrandCenterFonts,
} from '@spteck/spfx-react-controls';
import type { IBrandCenterFont } from '@spteck/spfx-react-controls';

// You can also provide fonts statically (useful for testing, or
// when fonts are fetched elsewhere)
const myFonts: IBrandCenterFont[] = [
  {
    id: '1',
    name: 'Contoso Corporate',
    isDefault: true,
    fontFaces: [
      { url: 'https://cdn.example.com/contoso-regular.woff2', fontWeight: 400, fontStyle: 'normal' },
      { url: 'https://cdn.example.com/contoso-bold.woff2',    fontWeight: 700, fontStyle: 'normal' },
    ],
  },
];

const StaticFontsDemo = () => {
  const { fontFamilyNames } = useBrandCenterFonts({ fonts: myFonts });

  return (
    <TypographyControl fontFamily={fontFamilyNames[0]} fontSize="l" block>
      Contoso Corporate — Hello World
    </TypographyControl>
  );
};`;

