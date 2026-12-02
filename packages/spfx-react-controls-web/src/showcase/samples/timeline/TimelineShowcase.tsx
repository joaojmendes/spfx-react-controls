import React from 'react';
import { tokens, Body1, Caption1 } from '@fluentui/react-components';
import {
  Checkmark12Regular,
  Star12Regular,
  Clock12Regular,
} from '@fluentui/react-icons';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { Stack, Timeline } from '@spteck/spfx-react-controls';
import { timelineProps, timelineItemProps } from '../../data/componentProps';
import {
  timelineBasicCode,
  timelineBulletsCode,
  timelineRightCode,
  timelineLineVariantsCode,
  timelineColorsCode,
  timelineReverseCode,
} from '../../data/timelineShowcaseCodeSamples';

export const TimelineShowcase: React.FC = () => {
  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Timeline"
        description="Display a vertical timeline of events with active state tracking, custom bullets, and configurable alignment."
      />

      {/* Basic with Active State */}
      <ShowcaseSection
        title="Basic with Active State"
        description="A simple timeline tracking order progress. Items up to the active index are highlighted."
        properties={timelineProps}
        code={timelineBasicCode}
      >
        <Timeline active={1}>
          <Timeline.Item title="Order placed">
            <Body1>Your order has been placed successfully.</Body1>
            <Caption1>2 hours ago</Caption1>
          </Timeline.Item>
          <Timeline.Item title="Processing">
            <Body1>Your order is being processed.</Body1>
            <Caption1>1 hour ago</Caption1>
          </Timeline.Item>
          <Timeline.Item title="Shipped">
            <Body1>Waiting for shipment pickup.</Body1>
          </Timeline.Item>
        </Timeline>
      </ShowcaseSection>

      {/* Custom Bullets */}
      <ShowcaseSection
        title="Custom Bullets"
        description="Place icons, avatars, or any React node inside the bullet for richer visual cues."
        properties={timelineItemProps}
        code={timelineBulletsCode}
      >
        <Timeline active={2} bulletSize={28}>
          <Timeline.Item bullet={<Checkmark12Regular />} title="Design">
            <Body1>Design phase completed.</Body1>
          </Timeline.Item>
          <Timeline.Item bullet={<Checkmark12Regular />} title="Development">
            <Body1>Feature implementation done.</Body1>
          </Timeline.Item>
          <Timeline.Item bullet={<Star12Regular />} title="Review">
            <Body1>Currently under review.</Body1>
          </Timeline.Item>
          <Timeline.Item bullet={<Clock12Regular />} title="Release">
            <Body1>Pending release approval.</Body1>
          </Timeline.Item>
        </Timeline>
      </ShowcaseSection>

      {/* Right Aligned */}
      <ShowcaseSection
        title="Right Aligned"
        description="Switch the bullet and line to the right side with align='right'."
        code={timelineRightCode}
      >
        <Timeline active={1} align="right">
          <Timeline.Item title="Morning standup">
            <Body1>Daily team sync at 9:00 AM.</Body1>
          </Timeline.Item>
          <Timeline.Item title="Sprint planning">
            <Body1>Plan tasks for the next two weeks.</Body1>
          </Timeline.Item>
          <Timeline.Item title="Retrospective">
            <Body1>Review the previous sprint outcomes.</Body1>
          </Timeline.Item>
        </Timeline>
      </ShowcaseSection>

      {/* Line Variants */}
      <ShowcaseSection
        title="Line Variants"
        description="Customize individual item line styles with solid, dashed, or dotted variants."
        code={timelineLineVariantsCode}
      >
        <Timeline active={2}>
          <Timeline.Item title="Solid Line" lineVariant="solid">
            <Body1>Default solid connecting line.</Body1>
          </Timeline.Item>
          <Timeline.Item title="Dashed Line" lineVariant="dashed">
            <Body1>Dashed line between items.</Body1>
          </Timeline.Item>
          <Timeline.Item title="Dotted Line" lineVariant="dotted">
            <Body1>Dotted line for visual variety.</Body1>
          </Timeline.Item>
        </Timeline>
      </ShowcaseSection>

      {/* Custom Colors */}
      <ShowcaseSection
        title="Custom Colors"
        description="Override colors globally or per item to convey status semantics."
        code={timelineColorsCode}
      >
        <Timeline active={3}>
          <Timeline.Item title="Success" color={tokens.colorPaletteGreenForeground1}>
            <Body1>Step completed successfully.</Body1>
          </Timeline.Item>
          <Timeline.Item title="Warning" color={tokens.colorPaletteYellowForeground1}>
            <Body1>Step requires attention.</Body1>
          </Timeline.Item>
          <Timeline.Item title="Info" color={tokens.colorPaletteBlueForeground2}>
            <Body1>Informational milestone.</Body1>
          </Timeline.Item>
          <Timeline.Item title="Error" color={tokens.colorPaletteRedForeground1}>
            <Body1>Step encountered an error.</Body1>
          </Timeline.Item>
        </Timeline>
      </ShowcaseSection>

      {/* Reverse Active */}
      <ShowcaseSection
        title="Reverse Active"
        description="Highlight items from the bottom up with reverseActive — useful for completion-first flows."
        code={timelineReverseCode}
      >
        <Timeline active={1} reverseActive>
          <Timeline.Item title="Future task">
            <Body1>Not yet reached.</Body1>
          </Timeline.Item>
          <Timeline.Item title="Current task">
            <Body1>In progress right now.</Body1>
          </Timeline.Item>
          <Timeline.Item title="Completed task">
            <Body1>Already finished.</Body1>
          </Timeline.Item>
        </Timeline>
      </ShowcaseSection>
    </Stack>
  );
};
