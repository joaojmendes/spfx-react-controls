import React from 'react';
import {
  tokens,
  Badge,
  Divider,
} from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { typographyControlProps, renderLabelProps, markdownRendererProps, mermaidDiagramProps } from '../../data/componentProps';
import { Stack } from '@spteck/spfx-react-controls';
import {
  TypographyControl,
  RenderLabel,
  MarkdownRenderer,
  MermaidDiagram,
} from '@spteck/spfx-react-controls';
import {
  sizeTokenMap,
  sizeSamples,
  typographySizesCode,
  fontWeightsCode,
  truncationCode,
  semanticHtmlCode,
  colorsSpacingCode,
  renderLabelCode,
  typographyMarkdownRendererCode,
  fontFamilyBasicCode,
  brandCenterLiveDemoCode,
  brandCenterFontsCode,
  brandCenterFontsStaticCode,
} from '../../data/typographyShowcaseData';
import {
  mermaidFlowchartCode,
  mermaidSequenceCode,
  mermaidClassDiagramCode,
  mermaidPieChartCode,
  mermaidGitGraphCode,
  mermaidThemedCode,
} from '../../data/mermaidShowcaseCodeSamples';

export const TypographyShowcase: React.FC = () => {
  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Typography"
        description="Text and diagram rendering — TypographyControl, RenderLabel, MarkdownRenderer, ContentRenderer, and MermaidDiagram."
      />

      {/* TypographyControl sizes */}
      <ShowcaseSection
        title="TypographyControl — Sizes"
        description="Flexible typography with size tokens mapped to Fluent UI design tokens."
        properties={typographyControlProps}
        code={typographySizesCode}
      >
        <Stack direction="vertical" gap="l">
          {sizeSamples.map(({ size, label }) => (
            <Stack key={size} direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl
                fontSize={size}
                fontWeight={size === 'xxl' ? 'bold' : size === 'xl' ? 'semibold' : 'regular'}
                block
              >
                {label}
              </TypographyControl>
              <Badge appearance="outline" size="small" color="informative">
                {size} — {sizeTokenMap[size].px}
              </Badge>
            </Stack>
          ))}
        </Stack>
      </ShowcaseSection>

      {/* TypographyControl — Font Weights */}
      <ShowcaseSection
        title="TypographyControl — Font Weights"
        description="Control font weight independently with regular, semibold, and bold."
        properties={typographyControlProps}
        code={fontWeightsCode}
      >
        <Stack direction="vertical" gap="m">
          <Stack direction="horizontal" gap="l" alignItems="center">
            <TypographyControl fontSize="l" fontWeight="regular" block>
              Regular weight
            </TypographyControl>
            <Badge appearance="outline" size="small">fontWeight="regular"</Badge>
          </Stack>
          <Stack direction="horizontal" gap="l" alignItems="center">
            <TypographyControl fontSize="l" fontWeight="semibold" block>
              Semibold weight
            </TypographyControl>
            <Badge appearance="outline" size="small">fontWeight="semibold"</Badge>
          </Stack>
          <Stack direction="horizontal" gap="l" alignItems="center">
            <TypographyControl fontSize="l" fontWeight="bold" block>
              Bold weight
            </TypographyControl>
            <Badge appearance="outline" size="small">fontWeight="bold"</Badge>
          </Stack>
        </Stack>
      </ShowcaseSection>

      {/* TypographyControl — Truncation */}
      <ShowcaseSection
        title="TypographyControl — Truncation"
        description="Truncate text to a specific number of lines with ellipsis."
        properties={typographyControlProps}
        code={truncationCode}
      >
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
        </Stack>
      </ShowcaseSection>

      {/* TypographyControl — Semantic HTML */}
      <ShowcaseSection
        title="TypographyControl — Semantic HTML"
        description="Render as different HTML elements using the 'as' prop for proper document semantics."
        properties={typographyControlProps}
        code={semanticHtmlCode}
      >
        <Stack direction="vertical" gap="s">
          <Stack direction="horizontal" gap="l" alignItems="baseline">
            <TypographyControl as="h1" fontSize="xxl" fontWeight="bold" block>
              Heading 1 (h1)
            </TypographyControl>
            <Badge appearance="tint" color="brand" size="small">h1 · xxl</Badge>
          </Stack>
          <Stack direction="horizontal" gap="l" alignItems="baseline">
            <TypographyControl as="h2" fontSize="xl" fontWeight="semibold" block>
              Heading 2 (h2)
            </TypographyControl>
            <Badge appearance="tint" color="brand" size="small">h2 · xl</Badge>
          </Stack>
          <Stack direction="horizontal" gap="l" alignItems="baseline">
            <TypographyControl as="h3" fontSize="l" fontWeight="semibold" block>
              Heading 3 (h3)
            </TypographyControl>
            <Badge appearance="tint" color="brand" size="small">h3 · l</Badge>
          </Stack>
          <Stack direction="horizontal" gap="l" alignItems="baseline">
            <TypographyControl as="p" fontSize="m" block>
              Paragraph text (p)
            </TypographyControl>
            <Badge appearance="tint" color="brand" size="small">p · m</Badge>
          </Stack>
          <Stack direction="horizontal" gap="l" alignItems="baseline">
            <TypographyControl as="span" fontSize="s">
              Inline span (span)
            </TypographyControl>
            <Badge appearance="tint" color="brand" size="small">span · s</Badge>
          </Stack>
        </Stack>
      </ShowcaseSection>

      {/* TypographyControl — Colors & Spacing */}
      <ShowcaseSection
        title="TypographyControl — Colors & Spacing"
        description="Apply Fluent UI color tokens and spacing via padding/margin props."
        properties={typographyControlProps}
        code={colorsSpacingCode}
      >
        <Stack direction="vertical" gap="m">
          <TypographyControl fontSize="l" color={tokens.colorBrandForeground1} padding="m" block style={{ background: tokens.colorNeutralBackground3, borderRadius: 8 }}>
            Brand colored text with padding="m"
          </TypographyControl>
          <TypographyControl fontSize="l" color={tokens.colorPaletteGreenForeground1} padding="m" block style={{ background: tokens.colorNeutralBackground3, borderRadius: 8 }}>
            Success colored text
          </TypographyControl>
          <TypographyControl fontSize="l" color={tokens.colorPaletteRedForeground1} padding="m" block style={{ background: tokens.colorNeutralBackground3, borderRadius: 8 }}>
            Danger colored text
          </TypographyControl>
          <TypographyControl fontSize="m" color={tokens.colorNeutralForeground3} padding="l" block style={{ background: tokens.colorNeutralBackground3, borderRadius: 8 }}>
            Subtle text with larger padding="l"
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* ─── TypographyControl — Font Family ─── */}
      <ShowcaseSection
        title="TypographyControl — Font Family"
        description="Use the fontFamily prop to apply any CSS font-family — including custom fonts from the SharePoint Brand Center."
        properties={typographyControlProps}
        code={fontFamilyBasicCode}
      >
        <Stack direction="vertical" gap="m">
          <Stack direction="horizontal" gap="l" alignItems="center">
            <TypographyControl fontFamily="Georgia, serif" fontSize="l" block>
              Georgia serif text
            </TypographyControl>
            <Badge appearance="outline" size="small">Georgia, serif</Badge>
          </Stack>
          <Stack direction="horizontal" gap="l" alignItems="center">
            <TypographyControl fontFamily="'Courier New', monospace" fontSize="l" block>
              Courier New monospace text
            </TypographyControl>
            <Badge appearance="outline" size="small">Courier New, monospace</Badge>
          </Stack>
          <Stack direction="horizontal" gap="l" alignItems="center">
            <TypographyControl fontFamily="cursive" fontSize="l" block>
              Cursive text
            </TypographyControl>
            <Badge appearance="outline" size="small">cursive</Badge>
          </Stack>
          <Stack direction="horizontal" gap="l" alignItems="center">
            <TypographyControl fontFamily="'Segoe UI', 'Helvetica Neue', sans-serif" fontSize="l" block>
              Segoe UI / Helvetica Neue
            </TypographyControl>
            <Badge appearance="outline" size="small">Segoe UI, Helvetica Neue</Badge>
          </Stack>
        </Stack>
      </ShowcaseSection>

      {/* ─── Brand Center Fonts — Live Demo ─── */}
      <ShowcaseSection
        title="Brand Center Fonts — Live Demo (Inter, Inter Tight, Roboto & Roboto Condensed)"
        description="Fonts from the SharePoint Brand Center rendered at various sizes and weights. In SPFx, useBrandCenterFonts fetches these automatically."
        code={brandCenterLiveDemoCode}
      >
        <Stack direction="vertical" gap="l">
          {/* ── Inter ── */}
          <Stack direction="vertical" gap="xs">
            <Stack direction="horizontal" gap="s" alignItems="center">
              <Badge appearance="filled" color="brand" size="small">Inter</Badge>
              <Badge appearance="outline" size="small" color="informative">Default Brand Font</Badge>
            </Stack>
          </Stack>
          <Stack direction="vertical" gap="m">
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Inter', sans-serif" fontSize="xxl" fontWeight="bold" block>
                The quick brown fox jumps
              </TypographyControl>
              <Badge appearance="outline" size="small">bold · xxl</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Inter', sans-serif" fontSize="xl" fontWeight="semibold" block>
                The quick brown fox jumps over the lazy dog
              </TypographyControl>
              <Badge appearance="outline" size="small">semibold · xl</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Inter', sans-serif" fontSize="l" fontWeight="regular" block>
                The quick brown fox jumps over the lazy dog
              </TypographyControl>
              <Badge appearance="outline" size="small">regular · l</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Inter', sans-serif" fontSize="m" fontWeight="regular" block>
                The quick brown fox jumps over the lazy dog — 0123456789
              </TypographyControl>
              <Badge appearance="outline" size="small">regular · m</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Inter', sans-serif" fontSize="s" fontWeight="regular" block>
                The quick brown fox jumps over the lazy dog — 0123456789
              </TypographyControl>
              <Badge appearance="outline" size="small">regular · s</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Inter', sans-serif" fontSize="xs" fontWeight="regular" block>
                The quick brown fox jumps over the lazy dog — 0123456789
              </TypographyControl>
              <Badge appearance="outline" size="small">regular · xs</Badge>
            </Stack>
          </Stack>

          <Divider />

          {/* ── Inter — All Font Weights ── */}
          <Stack direction="vertical" gap="xs">
            <Stack direction="horizontal" gap="s" alignItems="center">
              <Badge appearance="filled" color="brand" size="small">Inter</Badge>
              <Badge appearance="outline" size="small" color="informative">All Weights</Badge>
            </Stack>
          </Stack>
          <Stack direction="vertical" gap="m">
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Inter', sans-serif" fontSize="l" block style={{ fontWeight: 100 }}>
                Thin (100) — The quick brown fox
              </TypographyControl>
              <Badge appearance="outline" size="small">100</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Inter', sans-serif" fontSize="l" block style={{ fontWeight: 200 }}>
                Extra Light (200) — The quick brown fox
              </TypographyControl>
              <Badge appearance="outline" size="small">200</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Inter', sans-serif" fontSize="l" block style={{ fontWeight: 300 }}>
                Light (300) — The quick brown fox
              </TypographyControl>
              <Badge appearance="outline" size="small">300</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Inter', sans-serif" fontSize="l" fontWeight="regular" block>
                Regular (400) — The quick brown fox
              </TypographyControl>
              <Badge appearance="outline" size="small">400</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Inter', sans-serif" fontSize="l" block style={{ fontWeight: 500 }}>
                Medium (500) — The quick brown fox
              </TypographyControl>
              <Badge appearance="outline" size="small">500</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Inter', sans-serif" fontSize="l" fontWeight="semibold" block>
                Semibold (600) — The quick brown fox
              </TypographyControl>
              <Badge appearance="outline" size="small">600</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Inter', sans-serif" fontSize="l" fontWeight="bold" block>
                Bold (700) — The quick brown fox
              </TypographyControl>
              <Badge appearance="outline" size="small">700</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Inter', sans-serif" fontSize="l" block style={{ fontWeight: 800 }}>
                Extra Bold (800) — The quick brown fox
              </TypographyControl>
              <Badge appearance="outline" size="small">800</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Inter', sans-serif" fontSize="l" block style={{ fontWeight: 900 }}>
                Black (900) — The quick brown fox
              </TypographyControl>
              <Badge appearance="outline" size="small">900</Badge>
            </Stack>
          </Stack>

          <Divider />

          {/* ── Inter Tight ── */}
          <Stack direction="vertical" gap="xs">
            <Stack direction="horizontal" gap="s" alignItems="center">
              <Badge appearance="filled" color="severe" size="small">Inter Tight</Badge>
              <Badge appearance="outline" size="small" color="informative">Display Font</Badge>
            </Stack>
          </Stack>
          <Stack direction="vertical" gap="m">
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Inter Tight', sans-serif" fontSize="xxl" fontWeight="bold" block>
                The quick brown fox jumps
              </TypographyControl>
              <Badge appearance="outline" size="small">bold · xxl</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Inter Tight', sans-serif" fontSize="xl" fontWeight="semibold" block>
                The quick brown fox jumps over the lazy dog
              </TypographyControl>
              <Badge appearance="outline" size="small">semibold · xl</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Inter Tight', sans-serif" fontSize="l" fontWeight="regular" block>
                The quick brown fox jumps over the lazy dog
              </TypographyControl>
              <Badge appearance="outline" size="small">regular · l</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Inter Tight', sans-serif" fontSize="m" fontWeight="regular" block>
                The quick brown fox jumps over the lazy dog — 0123456789
              </TypographyControl>
              <Badge appearance="outline" size="small">regular · m</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Inter Tight', sans-serif" fontSize="s" fontWeight="regular" block>
                The quick brown fox jumps over the lazy dog — 0123456789
              </TypographyControl>
              <Badge appearance="outline" size="small">regular · s</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Inter Tight', sans-serif" fontSize="xs" fontWeight="regular" block>
                The quick brown fox jumps over the lazy dog — 0123456789
              </TypographyControl>
              <Badge appearance="outline" size="small">regular · xs</Badge>
            </Stack>
          </Stack>

          <Divider />

          {/* ── Roboto ── */}
          <Stack direction="vertical" gap="xs">
            <Stack direction="horizontal" gap="s" alignItems="center">
              <Badge appearance="filled" color="success" size="small">Roboto</Badge>
              <Badge appearance="outline" size="small" color="informative">Brand Font</Badge>
            </Stack>
          </Stack>
          <Stack direction="vertical" gap="m">
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Roboto', sans-serif" fontSize="xxl" fontWeight="bold" block>
                The quick brown fox jumps
              </TypographyControl>
              <Badge appearance="outline" size="small">bold · xxl</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Roboto', sans-serif" fontSize="xl" fontWeight="semibold" block>
                The quick brown fox jumps over the lazy dog
              </TypographyControl>
              <Badge appearance="outline" size="small">semibold · xl</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Roboto', sans-serif" fontSize="l" fontWeight="regular" block>
                The quick brown fox jumps over the lazy dog
              </TypographyControl>
              <Badge appearance="outline" size="small">regular · l</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Roboto', sans-serif" fontSize="m" fontWeight="regular" block>
                The quick brown fox jumps over the lazy dog — 0123456789
              </TypographyControl>
              <Badge appearance="outline" size="small">regular · m</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Roboto', sans-serif" fontSize="s" fontWeight="regular" block>
                The quick brown fox jumps over the lazy dog — 0123456789
              </TypographyControl>
              <Badge appearance="outline" size="small">regular · s</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Roboto', sans-serif" fontSize="xs" fontWeight="regular" block>
                The quick brown fox jumps over the lazy dog — 0123456789
              </TypographyControl>
              <Badge appearance="outline" size="small">regular · xs</Badge>
            </Stack>
          </Stack>

          <Divider />

          {/* ── Roboto — Key Weights ── */}
          <Stack direction="vertical" gap="xs">
            <Stack direction="horizontal" gap="s" alignItems="center">
              <Badge appearance="filled" color="success" size="small">Roboto</Badge>
              <Badge appearance="outline" size="small" color="informative">Brand Center Weights</Badge>
            </Stack>
          </Stack>
          <Stack direction="vertical" gap="m">
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Roboto', sans-serif" fontSize="l" block style={{ fontWeight: 100 }}>
                Thin (100) — The quick brown fox
              </TypographyControl>
              <Badge appearance="outline" size="small">100</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Roboto', sans-serif" fontSize="l" block style={{ fontWeight: 200 }}>
                Extra Light (200) — The quick brown fox
              </TypographyControl>
              <Badge appearance="outline" size="small">200</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Roboto', sans-serif" fontSize="l" fontWeight="regular" block>
                Regular (400) — The quick brown fox
              </TypographyControl>
              <Badge appearance="outline" size="small">400</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Roboto', sans-serif" fontSize="l" block style={{ fontWeight: 500 }}>
                Medium (500) — The quick brown fox
              </TypographyControl>
              <Badge appearance="outline" size="small">500</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Roboto', sans-serif" fontSize="l" fontWeight="bold" block>
                Bold (700) — The quick brown fox
              </TypographyControl>
              <Badge appearance="outline" size="small">700</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Roboto', sans-serif" fontSize="l" block style={{ fontWeight: 900 }}>
                Black (900) — The quick brown fox
              </TypographyControl>
              <Badge appearance="outline" size="small">900</Badge>
            </Stack>
          </Stack>

          <Divider />

          {/* ── Roboto Condensed ── */}
          <Stack direction="vertical" gap="xs">
            <Stack direction="horizontal" gap="s" alignItems="center">
              <Badge appearance="filled" color="warning" size="small">Roboto Condensed</Badge>
              <Badge appearance="outline" size="small" color="informative">Semi Condensed Variant</Badge>
            </Stack>
          </Stack>
          <Stack direction="vertical" gap="m">
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Roboto Condensed', sans-serif" fontSize="xxl" fontWeight="bold" block>
                The quick brown fox jumps
              </TypographyControl>
              <Badge appearance="outline" size="small">bold · xxl</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Roboto Condensed', sans-serif" fontSize="xl" fontWeight="semibold" block>
                The quick brown fox jumps over the lazy dog
              </TypographyControl>
              <Badge appearance="outline" size="small">semibold · xl</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Roboto Condensed', sans-serif" fontSize="l" fontWeight="regular" block>
                The quick brown fox jumps over the lazy dog
              </TypographyControl>
              <Badge appearance="outline" size="small">regular · l</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Roboto Condensed', sans-serif" fontSize="m" fontWeight="regular" block>
                The quick brown fox jumps over the lazy dog — 0123456789
              </TypographyControl>
              <Badge appearance="outline" size="small">regular · m</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Roboto Condensed', sans-serif" fontSize="s" fontWeight="regular" block>
                The quick brown fox jumps over the lazy dog — 0123456789
              </TypographyControl>
              <Badge appearance="outline" size="small">regular · s</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Roboto Condensed', sans-serif" fontSize="xs" fontWeight="regular" block>
                The quick brown fox jumps over the lazy dog — 0123456789
              </TypographyControl>
              <Badge appearance="outline" size="small">regular · xs</Badge>
            </Stack>
          </Stack>

          <Divider />

          {/* ── Roboto Condensed — Key Weights ── */}
          <Stack direction="vertical" gap="xs">
            <Stack direction="horizontal" gap="s" alignItems="center">
              <Badge appearance="filled" color="warning" size="small">Roboto Condensed</Badge>
              <Badge appearance="outline" size="small" color="informative">Brand Center Weights</Badge>
            </Stack>
          </Stack>
          <Stack direction="vertical" gap="m">
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Roboto Condensed', sans-serif" fontSize="l" fontWeight="semibold" block>
                SemiBold (600) — The quick brown fox
              </TypographyControl>
              <Badge appearance="outline" size="small">600</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Roboto Condensed', sans-serif" fontSize="l" fontWeight="bold" block>
                Bold (700) — The quick brown fox
              </TypographyControl>
              <Badge appearance="outline" size="small">700</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Roboto Condensed', sans-serif" fontSize="l" block style={{ fontWeight: 800 }}>
                Extra Bold (800) — The quick brown fox
              </TypographyControl>
              <Badge appearance="outline" size="small">800</Badge>
            </Stack>
            <Stack direction="horizontal" gap="l" alignItems="baseline">
              <TypographyControl fontFamily="'Roboto Condensed', sans-serif" fontSize="l" block style={{ fontWeight: 900 }}>
                Black (900) — The quick brown fox
              </TypographyControl>
              <Badge appearance="outline" size="small">900</Badge>
            </Stack>
          </Stack>

          <Divider />

          {/* ── Side-by-side comparison ── */}
          <Stack direction="vertical" gap="xs">
            <Stack direction="horizontal" gap="s" alignItems="center">
              <Badge appearance="tint" color="brand" size="small">Comparison</Badge>
              <TypographyControl fontSize="xs" fontWeight="semibold">All Brand Center Fonts</TypographyControl>
            </Stack>
          </Stack>
          <Stack direction="vertical" gap="m" padding="m" style={{ borderRadius: 8, background: tokens.colorNeutralBackground3 }}>
            <TypographyControl fontFamily="'Inter', sans-serif" fontSize="xl" fontWeight="bold" block>
              Inter — ABCDEFGHIJKLMNOPQRSTUVWXYZ
            </TypographyControl>
            <TypographyControl fontFamily="'Inter Tight', sans-serif" fontSize="xl" fontWeight="bold" block>
              Inter Tight — ABCDEFGHIJKLMNOPQRSTUVWXYZ
            </TypographyControl>
            <TypographyControl fontFamily="'Roboto', sans-serif" fontSize="xl" fontWeight="bold" block>
              Roboto — ABCDEFGHIJKLMNOPQRSTUVWXYZ
            </TypographyControl>
            <TypographyControl fontFamily="'Roboto Condensed', sans-serif" fontSize="xl" fontWeight="bold" block>
              Roboto Condensed — ABCDEFGHIJKLMNOPQRSTUVWXYZ
            </TypographyControl>
            <Divider />
            <TypographyControl fontFamily="'Inter', sans-serif" fontSize="l" block>
              Inter — abcdefghijklmnopqrstuvwxyz 0123456789
            </TypographyControl>
            <TypographyControl fontFamily="'Inter Tight', sans-serif" fontSize="l" block>
              Inter Tight — abcdefghijklmnopqrstuvwxyz 0123456789
            </TypographyControl>
            <TypographyControl fontFamily="'Roboto', sans-serif" fontSize="l" block>
              Roboto — abcdefghijklmnopqrstuvwxyz 0123456789
            </TypographyControl>
            <TypographyControl fontFamily="'Roboto Condensed', sans-serif" fontSize="l" block>
              Roboto Condensed — abcdefghijklmnopqrstuvwxyz 0123456789
            </TypographyControl>
          </Stack>
        </Stack>
      </ShowcaseSection>

      {/* ─── Brand Center Fonts — useBrandCenterFonts Hook ─── */}
      <ShowcaseSection
        title="Brand Center Fonts — useBrandCenterFonts Hook"
        description="The useBrandCenterFonts hook loads custom fonts from the SharePoint Brand Center, injects @font-face rules, and returns font family names ready for TypographyControl."
        code={brandCenterFontsCode}
      >
        <Stack direction="vertical" gap="s" padding="m" style={{ borderRadius: 8, background: tokens.colorNeutralBackground3 }}>
          <Stack direction="horizontal" gap="s" alignItems="center">
            <Badge appearance="filled" color="brand" size="small">Brand Center</Badge>
            <TypographyControl fontSize="xs" fontWeight="semibold">useBrandCenterFonts Hook</TypographyControl>
          </Stack>
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3} block>
            Fetches the Brand Center configuration via <strong>/_api/SP.BrandCenter/Configuration</strong>, then
            queries the Brand Fonts library items. Injects @font-face CSS rules and returns <code>fonts</code>,{' '}
            <code>fontFamilyNames</code>, <code>defaultFont</code>, <code>loading</code>, <code>error</code>,{' '}
            <code>isBrandCenterAvailable</code>, and <code>refresh</code>.
          </TypographyControl>
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3} block marginTop="xs">
            Works with SPFx cookie-based authentication automatically. Falls back to Fluent UI 9 default
            fonts (Segoe UI) when Brand Center is not configured for the tenant.
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* ─── Brand Center Fonts — Static Fonts ─── */}
      <ShowcaseSection
        title="Brand Center Fonts — Static / Pre-loaded"
        description="Pass fonts statically for offline / testing scenarios, or when Brand Center data is already available."
        code={brandCenterFontsStaticCode}
      >
        <Stack direction="vertical" gap="s" padding="m" style={{ borderRadius: 8, background: tokens.colorNeutralBackground3 }}>
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3} block>
            Supply an array of <code>IBrandCenterFont</code> objects to skip the API call.
            The hook will still inject <strong>@font-face</strong> rules and return the same convenient properties.
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* RenderLabel */}
      <ShowcaseSection
        title="RenderLabel"
        description="Label with optional icon and required indicator."
        properties={renderLabelProps}
        code={renderLabelCode}
      >
        <Stack direction="vertical" gap="m">
          <RenderLabel label="Email Address" isRequired />
          <RenderLabel label="Description" />
          <RenderLabel label="Settings" icon="⚙️" />
        </Stack>
      </ShowcaseSection>

      {/* MarkdownRenderer */}
      <ShowcaseSection
        title="MarkdownRenderer"
        description="Renders Markdown to styled HTML using markdown-it."
        properties={markdownRendererProps}
        code={typographyMarkdownRendererCode}
      >
        <Stack direction="vertical" padding="m" style={{ maxWidth: 500, borderRadius: 8, background: tokens.colorNeutralBackground3 }}>
          <MarkdownRenderer
            content={`# Welcome\n\nThis is **bold** and *italic*.\n\n- List item 1\n- List item 2\n\n> A blockquote\n\n\`inline code\` and a [link](https://example.com).`}
          />
        </Stack>
      </ShowcaseSection>

      {/* ─── MermaidDiagram — Flowchart ─── */}
      <ShowcaseSection
        title="MermaidDiagram — Flowchart"
        description="Renders Mermaid diagrams from inline source strings. Supports all Mermaid diagram types."
        properties={mermaidDiagramProps}
        code={mermaidFlowchartCode}
      >
        <MermaidDiagram
          source={`graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Do something]
    B -->|No| D[Do something else]
    C --> E[End]
    D --> E`}
        />
      </ShowcaseSection>

      {/* ─── MermaidDiagram — Sequence ─── */}
      <ShowcaseSection
        title="MermaidDiagram — Sequence Diagram"
        description="Sequence diagrams model interactions between participants over time."
        code={mermaidSequenceCode}
      >
        <MermaidDiagram
          source={`sequenceDiagram
    participant U as User
    participant C as Client
    participant S as Server
    participant DB as Database

    U->>C: Click button
    C->>S: API request
    S->>DB: Query data
    DB-->>S: Return results
    S-->>C: JSON response
    C-->>U: Render UI`}
        />
      </ShowcaseSection>

      {/* ─── MermaidDiagram — Class Diagram ─── */}
      <ShowcaseSection
        title="MermaidDiagram — Class Diagram"
        description="Class diagrams auto-detect dark/light theme from the Fluent UI provider."
        code={mermaidClassDiagramCode}
      >
        <MermaidDiagram
          source={`classDiagram
    class IBaseProps {
      +string className
      +CSSProperties styles
      +string width
      +string height
    }
    class IMermaidDiagramProps {
      +string source
      +string url
      +MermaidTheme theme
      +boolean zoomable
      +onRendered() void
      +onError() void
    }
    IBaseProps <|-- IMermaidDiagramProps`}
        />
      </ShowcaseSection>

      {/* ─── MermaidDiagram — Pie Chart ─── */}
      <ShowcaseSection
        title="MermaidDiagram — Pie Chart"
        description="Simple pie charts for proportional data visualization."
        code={mermaidPieChartCode}
      >
        <MermaidDiagram
          source={`pie title Project Time Distribution
    "Development" : 45
    "Testing" : 20
    "Design" : 15
    "Documentation" : 10
    "Meetings" : 10`}
        />
      </ShowcaseSection>

      {/* ─── MermaidDiagram — Git Graph ─── */}
      <ShowcaseSection
        title="MermaidDiagram — Git Graph"
        description='Git graph with theme=&quot;dark&quot; for visualizing branch workflows.'
        code={mermaidGitGraphCode}
      >
        <MermaidDiagram
          source={`gitGraph
    commit
    commit
    branch feature
    checkout feature
    commit
    commit
    checkout main
    merge feature
    commit`}
          theme="dark"
          backgroundColor={tokens.colorNeutralBackground5}
        />
      </ShowcaseSection>

      {/* ─── MermaidDiagram — Themes ─── */}
      <ShowcaseSection
        title="MermaidDiagram — Themes"
        description="Available themes: default, neutral, dark, forest, base."
        code={mermaidThemedCode}
      >
        <Stack direction="vertical" gap="m">
          {(['default', 'neutral', 'dark', 'forest'] as const).map((t) => (
            <Stack key={t} direction="vertical" gap="xs">
              <Badge appearance="outline" size="small" color="informative">{t}</Badge>
              <MermaidDiagram
                source={`graph LR
    A[Start] --> B[Process] --> C[End]`}
                theme={t}
                backgroundColor={t === 'dark' ? tokens.colorNeutralBackground5 : undefined}
              />
            </Stack>
          ))}
        </Stack>
      </ShowcaseSection>

    </Stack>
  );
};
