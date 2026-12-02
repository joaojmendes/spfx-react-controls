import React, { useCallback } from 'react';
import { tokens, Text, Spinner } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { Stack, InlineSVG } from '@spteck/spfx-react-controls';
import { inlineSvgProps } from '../../data/componentProps';
import {
  inlineSvgBasicCode,
  inlineSvgSizesCode,
  inlineSvgAccessibilityCode,
  inlineSvgPreProcessorCode,
  inlineSvgUniqueIDsCode,
  inlineSvgStatesCode,
} from '../../data/inlineSvgShowcaseCodeSamples';

const concentricCircles = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <circle cx="60" cy="60" r="50" fill="none" stroke="currentColor" stroke-width="4" />
  <circle cx="60" cy="60" r="30" fill="currentColor" opacity="0.2" />
  <circle cx="60" cy="60" r="12" fill="currentColor" />
</svg>`;

const nestedSquares = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <rect x="10" y="10" width="80" height="80" rx="16" fill="currentColor" opacity="0.15" />
  <rect x="25" y="25" width="50" height="50" rx="8" fill="currentColor" opacity="0.3" />
  <rect x="38" y="38" width="24" height="24" rx="4" fill="currentColor" />
</svg>`;

const triangleIcon = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
  <polygon points="50,10 90,90 10,90" fill="currentColor" opacity="0.3" />
  <polygon points="50,30 75,80 25,80" fill="currentColor" />
</svg>`;

const coloredCircles = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
  <circle cx="50" cy="50" r="40" fill="#ff0000" />
  <circle cx="50" cy="50" r="25" fill="#00ff00" />
  <circle cx="50" cy="50" r="12" fill="#0000ff" />
</svg>`;

const gradientCircle = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="80" height="80">
  <defs>
    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#0078d4;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#50e6ff;stop-opacity:1" />
    </linearGradient>
  </defs>
  <circle cx="50" cy="50" r="40" fill="url(#grad)" />
</svg>`;

export const InlineSVGShowcase: React.FC = () => {
  const replaceColors = useCallback(
    (code: string) => code.replace(/fill="#[a-fA-F0-9]{6}"/g, 'fill="currentColor"'),
    [],
  );

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="InlineSVG"
        description="Load and render SVGs from raw strings, data URIs, or remote URLs with built-in caching, sanitization, and accessibility support."
      />

      {/* Basic */}
      <ShowcaseSection
        title="Raw SVG String"
        description="Pass an SVG string directly to the src prop. The SVG is sanitized and rendered inline."
        properties={inlineSvgProps}
        code={inlineSvgBasicCode}
      >
        <InlineSVG src={concentricCircles} style={{ color: tokens.colorBrandForeground1 }} />
      </ShowcaseSection>

      {/* Sizes */}
      <ShowcaseSection
        title="Custom Sizes"
        description="Override the SVG dimensions with width and height props."
        code={inlineSvgSizesCode}
      >
        <Stack direction="horizontal" gap="l" style={{ alignItems: 'center' }}>
          <InlineSVG
            src={nestedSquares}
            width={48}
            height={48}
            style={{ color: tokens.colorPaletteGreenForeground1 }}
          />
          <InlineSVG
            src={nestedSquares}
            width={80}
            height={80}
            style={{ color: tokens.colorPaletteBlueForeground2 }}
          />
          <InlineSVG
            src={nestedSquares}
            width={120}
            height={120}
            style={{ color: tokens.colorPalettePurpleForeground2 }}
          />
        </Stack>
      </ShowcaseSection>

      {/* Accessibility */}
      <ShowcaseSection
        title="Title & Description"
        description="Inject a <title> and <desc> into the SVG for screen readers. Overrides existing tags."
        code={inlineSvgAccessibilityCode}
      >
        <InlineSVG
          src={triangleIcon}
          title="Warning triangle"
          description="A triangle icon used to indicate a warning state"
          style={{ color: tokens.colorPaletteYellowForeground1 }}
        />
      </ShowcaseSection>

      {/* PreProcessor */}
      <ShowcaseSection
        title="PreProcessor"
        description="Transform the SVG string before rendering — for example, replacing hardcoded fills with currentColor to inherit CSS color."
        code={inlineSvgPreProcessorCode}
      >
        <Stack direction="horizontal" gap="l" style={{ alignItems: 'center' }}>
          <Stack direction="vertical" gap="xs" style={{ alignItems: 'center' }}>
            <InlineSVG src={coloredCircles} width={80} height={80} />
            <Text size={200}>Original</Text>
          </Stack>
          <Stack direction="vertical" gap="xs" style={{ alignItems: 'center' }}>
            <InlineSVG
              src={coloredCircles}
              preProcessor={replaceColors}
              width={80}
              height={80}
              style={{ color: tokens.colorBrandForeground1 }}
            />
            <Text size={200}>PreProcessed</Text>
          </Stack>
        </Stack>
      </ShowcaseSection>

      {/* UniqueIDs */}
      <ShowcaseSection
        title="Unique IDs"
        description="Enable uniquifyIDs to prevent SVG ID collisions when rendering the same SVG multiple times on a page."
        code={inlineSvgUniqueIDsCode}
      >
        <Stack direction="horizontal" gap="l">
          <InlineSVG src={gradientCircle} uniquifyIDs />
          <InlineSVG src={gradientCircle} uniquifyIDs />
          <InlineSVG src={gradientCircle} uniquifyIDs />
        </Stack>
      </ShowcaseSection>

      {/* Loading & Error */}
      <ShowcaseSection
        title="Loading & Error States"
        description="Show a loader while fetching and fallback content on error. Children are rendered as the fallback."
        code={inlineSvgStatesCode}
      >
        <InlineSVG
          src="https://invalid-url-that-will-fail.example/icon.svg"
          loader={<Spinner size="small" label="Loading SVG..." />}
        >
          <Text style={{ color: tokens.colorPaletteRedForeground1 }}>
            Failed to load the SVG.
          </Text>
        </InlineSVG>
      </ShowcaseSection>
    </Stack>
  );
};
