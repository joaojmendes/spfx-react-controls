import React from 'react';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { Stack, Blockquote } from '@spteck/spfx-react-controls';
import { blockquoteProps } from '../../data/componentProps';
import {
  Checkmark24Regular,
  Warning24Regular,
  ErrorCircle24Regular,
  Info24Regular,
  Star24Regular,
} from '@fluentui/react-icons';
import {
  blockquoteBasicCode,
  blockquoteWithIconCode,
  blockquoteColorsCode,
  blockquoteRadiusCode,
  blockquoteCustomColorCode,
} from '../../data/blockquoteShowcaseCodeSamples';

export const BlockquoteShowcase: React.FC = () => {
  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Blockquote"
        description="Styled quotation block with optional icon badge, semantic color variants, and citation support."
      />

      {/* Basic */}
      <ShowcaseSection
        title="Basic"
        description="A simple blockquote with a citation."
        properties={blockquoteProps}
        code={blockquoteBasicCode}
      >
        <Stack direction="vertical" gap="m" style={{ maxWidth: 600 }}>
          <Blockquote cite="— Albert Einstein">
            Imagination is more important than knowledge.
          </Blockquote>
        </Stack>
      </ShowcaseSection>

      {/* With Icon */}
      <ShowcaseSection
        title="With Icon"
        description="Pass any React node as the icon prop — it renders in an absolute-positioned badge at the top-left corner."
        code={blockquoteWithIconCode}
      >
        <Stack direction="vertical" gap="m" style={{ maxWidth: 600 }}>
          <Blockquote icon={<Info24Regular />} color="info" cite="— Documentation">
            Always check the official docs before opening an issue.
          </Blockquote>
        </Stack>
      </ShowcaseSection>

      {/* Color Variants */}
      <ShowcaseSection
        title="Color Variants"
        description="Six semantic color presets: brand, subtle, success, warning, danger, and info."
        code={blockquoteColorsCode}
      >
        <Stack direction="vertical" gap="l" style={{ maxWidth: 600 }}>
          <Blockquote icon={<Checkmark24Regular />} color="success">
            Operation completed successfully.
          </Blockquote>
          <Blockquote icon={<Warning24Regular />} color="warning">
            This action cannot be undone.
          </Blockquote>
          <Blockquote icon={<ErrorCircle24Regular />} color="danger">
            Failed to connect to the server.
          </Blockquote>
          <Blockquote icon={<Info24Regular />} color="info">
            Your session will expire in 5 minutes.
          </Blockquote>
          <Blockquote icon={<Star24Regular />} color="brand">
            Welcome to the new version of the platform!
          </Blockquote>
          <Blockquote color="subtle">
            A quiet note with no icon and subtle styling.
          </Blockquote>
        </Stack>
      </ShowcaseSection>

      {/* Radius */}
      <ShowcaseSection
        title="Border Radius"
        description="Control the end-side border radius with small, medium, large, or xLarge presets."
        code={blockquoteRadiusCode}
      >
        <Stack direction="vertical" gap="m" style={{ maxWidth: 600 }}>
          <Blockquote radius="small" color="brand">Small radius</Blockquote>
          <Blockquote radius="medium" color="brand">Medium radius (default)</Blockquote>
          <Blockquote radius="large" color="brand">Large radius</Blockquote>
          <Blockquote radius="xLarge" color="brand">Extra-large radius</Blockquote>
        </Stack>
      </ShowcaseSection>

      {/* Custom Color */}
      <ShowcaseSection
        title="Custom Color"
        description="Pass any valid CSS color string for fully custom styling."
        code={blockquoteCustomColorCode}
      >
        <Stack direction="vertical" gap="m" style={{ maxWidth: 600 }}>
          <Blockquote color="#8b5cf6" cite="— Custom">
            You can pass any valid CSS color string as the color prop.
          </Blockquote>
        </Stack>
      </ShowcaseSection>
    </Stack>
  );
};
