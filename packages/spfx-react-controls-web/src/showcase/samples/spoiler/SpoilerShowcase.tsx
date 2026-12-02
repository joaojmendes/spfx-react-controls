import React, { useState } from 'react';
import { tokens, Body1 } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { Stack, Spoiler } from '@spteck/spfx-react-controls';
import { spoilerProps } from '../../data/componentProps';
import {
  spoilerBasicCode,
  spoilerNoSpoilerCode,
  spoilerTransitionCode,
  spoilerControlledCode,
  spoilerDefaultExpandedCode,
  spoilerNoAnimationCode,
} from '../../data/spoilerShowcaseCodeSamples';

const paragraphStyle: React.CSSProperties = {
  margin: 0,
  padding: `${tokens.spacingVerticalXS} 0`,
  color: tokens.colorNeutralForeground1,
  fontSize: tokens.fontSizeBase300,
  lineHeight: tokens.lineHeightBase300,
};

export const SpoilerShowcase: React.FC = () => {
  const [controlled, setControlled] = useState(false);

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Spoiler"
        description="Toggle visibility of long content with a show/hide control and smooth collapse animation."
      />

      {/* Basic */}
      <ShowcaseSection
        title="Basic"
        description="Content taller than maxHeight is clipped with a toggle button to reveal the rest."
        properties={spoilerProps}
        code={spoilerBasicCode}
      >
        <Spoiler maxHeight={80} showLabel="Show more" hideLabel="Hide">
          <p style={paragraphStyle}>
            SPFx React Controls provides a rich set of Fluent UI 9 based components for building modern SharePoint Framework and React applications.
          </p>
          <p style={paragraphStyle}>
            Each component follows accessibility best practices, uses Fluent UI design tokens for consistent theming, and is optimized for performance with React.memo and useMemo.
          </p>
          <p style={paragraphStyle}>
            The library includes layout primitives, data display grids, form inputs, feedback indicators, navigation controls, and content renderers — all ready to use out of the box.
          </p>
          <p style={paragraphStyle}>
            This paragraph is hidden by default and only visible after expanding the spoiler. It demonstrates the smooth height transition built into the component.
          </p>
        </Spoiler>
      </ShowcaseSection>

      {/* No spoiler needed */}
      <ShowcaseSection
        title="No Spoiler Needed"
        description="When content fits within maxHeight, the toggle button is automatically hidden."
        code={spoilerNoSpoilerCode}
      >
        <Spoiler maxHeight={200} showLabel="Show more" hideLabel="Hide">
          <p style={paragraphStyle}>
            This short content fits within 200px — no spoiler toggle appears.
          </p>
        </Spoiler>
      </ShowcaseSection>

      {/* Custom transition */}
      <ShowcaseSection
        title="Custom Transition Duration"
        description="Control the speed of the collapse/expand animation with transitionDuration."
        code={spoilerTransitionCode}
      >
        <Spoiler maxHeight={60} showLabel="Expand (500ms)" hideLabel="Collapse (500ms)" transitionDuration={500}>
          <p style={paragraphStyle}>
            This spoiler uses a custom 500ms transition for a slower, smoother reveal effect.
          </p>
          <p style={paragraphStyle}>
            Adjust transitionDuration to match your design language — higher values feel more cinematic, lower values feel snappier.
          </p>
          <p style={paragraphStyle}>
            Third paragraph to ensure content overflows and the toggle appears.
          </p>
        </Spoiler>
      </ShowcaseSection>

      {/* Controlled */}
      <ShowcaseSection
        title="Controlled"
        description="Manage expanded state externally with expanded and onExpandedChange."
        code={spoilerControlledCode}
      >
        <Stack direction="vertical" gap="s">
          <Body1>External state: <strong>{controlled ? 'Expanded' : 'Collapsed'}</strong></Body1>
          <Spoiler
            maxHeight={60}
            showLabel="Show details"
            hideLabel="Hide details"
            expanded={controlled}
            onExpandedChange={setControlled}
          >
            <p style={paragraphStyle}>
              This spoiler is fully controlled — the parent component owns the expanded state.
            </p>
            <p style={paragraphStyle}>
              Useful when you need to sync visibility with other UI elements or persist the state.
            </p>
            <p style={paragraphStyle}>
              The toggle still works via the button, but the state is managed externally.
            </p>
          </Spoiler>
        </Stack>
      </ShowcaseSection>

      {/* Default expanded */}
      <ShowcaseSection
        title="Default Expanded"
        description="Start with content expanded using defaultExpanded."
        code={spoilerDefaultExpandedCode}
      >
        <Spoiler maxHeight={60} showLabel="Show more" hideLabel="Hide" defaultExpanded>
          <p style={paragraphStyle}>
            This content starts expanded by default. The user can click "Hide" to collapse it.
          </p>
          <p style={paragraphStyle}>
            Use defaultExpanded for content that should be visible on first render but can be collapsed to save space.
          </p>
          <p style={paragraphStyle}>
            This is especially useful for FAQ sections or detailed descriptions.
          </p>
        </Spoiler>
      </ShowcaseSection>

      {/* No animation */}
      <ShowcaseSection
        title="No Animation"
        description="Set transitionDuration to 0 for instant toggle without animation."
        code={spoilerNoAnimationCode}
      >
        <Spoiler maxHeight={60} showLabel="Show" hideLabel="Hide" transitionDuration={0}>
          <p style={paragraphStyle}>
            Instant toggle with no transition animation — the content snaps open and closed.
          </p>
          <p style={paragraphStyle}>
            This is ideal for situations where reduced motion is preferred or animation feels distracting.
          </p>
        </Spoiler>
      </ShowcaseSection>
    </Stack>
  );
};
