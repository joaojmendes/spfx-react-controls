import React from 'react';
import {
  Title1,
  Title3,
  Subtitle1,
  Subtitle2,
  Body1,
  Caption1,
} from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { Stack, BackgroundImage } from '@spteck/spfx-react-controls';
import { backgroundImageProps } from '../../data/componentProps';
import {
  backgroundImageBasicCode,
  backgroundImageRadiusCode,
  backgroundImageOverlayCode,
  backgroundImageCardCode,
  backgroundImageEmptyCode,
} from '../../data/backgroundImageShowcaseCodeSamples';

const heroTextStyle: React.CSSProperties = {
  color: '#fff',
  textShadow: '0 1px 4px rgba(0,0,0,0.4)',
};

const overlayStyle: React.CSSProperties = {
  padding: 56,
  background: 'rgba(0,0,0,0.5)',
  minHeight: '100%',
};

export const BackgroundImageShowcase: React.FC = () => {
  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="BackgroundImage"
        description="Display content over a full-width background image with cover sizing, center positioning, and configurable border radius."
      />

      {/* Basic — Title1 + Body1 */}
      <ShowcaseSection
        title="Basic"
        description="Render children on top of a full-cover background image."
        properties={backgroundImageProps}
        code={backgroundImageBasicCode}
      >
        <BackgroundImage src="https://picsum.photos/seed/bg1/1200/600" style={{ minHeight: 420 }}>
          <Stack direction="vertical" gap="s" style={{ padding: 64 }}>
            <Title1 style={heroTextStyle}>Hero Section</Title1>
            <Body1 style={heroTextStyle}>Content rendered on top of a background image.</Body1>
          </Stack>
        </BackgroundImage>
      </ShowcaseSection>

      {/* Radius — Title3 + Body1 */}
      <ShowcaseSection
        title="With Radius"
        description="Apply border-radius using Fluent token presets or any CSS value."
        code={backgroundImageRadiusCode}
      >
        <BackgroundImage src="https://picsum.photos/seed/bg2/1200/500" radius="large" style={{ minHeight: 340 }}>
          <Stack direction="vertical" gap="s" style={{ padding: 56 }}>
            <Title3 style={heroTextStyle}>Rounded Corners</Title3>
            <Body1 style={heroTextStyle}>Uses radius=&quot;large&quot; for smooth border rounding.</Body1>
          </Stack>
        </BackgroundImage>
      </ShowcaseSection>

      {/* Dark overlay — Subtitle1 + Body1 */}
      <ShowcaseSection
        title="With Dark Overlay"
        description="Wrap children in a semi-transparent layer for better text readability."
        code={backgroundImageOverlayCode}
      >
        <BackgroundImage src="https://picsum.photos/seed/bg3/1200/500" style={{ minHeight: 340 }}>
          <Stack direction="vertical" gap="s" style={overlayStyle}>
            <Subtitle1 style={heroTextStyle}>Dark Overlay</Subtitle1>
            <Body1 style={heroTextStyle}>Semi-transparent background improves contrast and readability over busy images.</Body1>
          </Stack>
        </BackgroundImage>
      </ShowcaseSection>

      {/* Grid of cards — Subtitle2 + Caption1 */}
      <ShowcaseSection
        title="Image Cards Grid"
        description="Combine multiple BackgroundImage components in a grid layout for card-like visuals."
        code={backgroundImageCardCode}
      >
        <Stack direction="horizontal" gap="m" wrap>
          <BackgroundImage src="https://picsum.photos/seed/card1/600/380" radius="medium" style={{ flex: 1, minWidth: 200, minHeight: 280 }}>
            <Stack direction="vertical" gap="xs" style={{ padding: 32 }}>
              <Subtitle2 style={heroTextStyle}>Mountain View</Subtitle2>
              <Caption1 style={heroTextStyle}>Nature photography</Caption1>
            </Stack>
          </BackgroundImage>
          <BackgroundImage src="https://picsum.photos/seed/card2/600/380" radius="medium" style={{ flex: 1, minWidth: 200, minHeight: 280 }}>
            <Stack direction="vertical" gap="xs" style={{ padding: 32 }}>
              <Subtitle2 style={heroTextStyle}>City Lights</Subtitle2>
              <Caption1 style={heroTextStyle}>Urban landscape</Caption1>
            </Stack>
          </BackgroundImage>
        </Stack>
      </ShowcaseSection>

      {/* Decorative (no children) */}
      <ShowcaseSection
        title="Decorative (No Children)"
        description="Use without children as a pure decorative background element with a fixed height."
        code={backgroundImageEmptyCode}
      >
        <BackgroundImage
          src="https://picsum.photos/seed/bg4/800/200"
          radius="medium"
          style={{ height: 320 }}
        />
      </ShowcaseSection>
    </Stack>
  );
};
