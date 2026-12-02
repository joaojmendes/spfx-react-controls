import { Badge, Link, tokens } from '@fluentui/react-components';
import { Comment24Regular, Edit24Regular, Megaphone24Regular } from '@fluentui/react-icons';
import {
  ActivityItem,
  Stack,
  TypographyControl,
} from '@spteck/spfx-react-controls';
import React from 'react';

import { activityItemProps } from '../../data/componentProps';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import activityItemBasicSource from './ActivityItemBasicShowcase.tsx.raw';

export const ActivityItemBasicShowcase: React.FC = () => {
  const focusableItemRef = React.useRef<HTMLDivElement>(null);

  return (
    <ShowcaseSection
      title="ActivityItem Content"
      description="Icon activities support rich descriptions, comments, timestamps, deprecated text aliases, native root attributes, and forwarded refs."
      code={activityItemBasicSource}
      properties={activityItemProps}
    >
      <Stack
        direction="vertical"
        gap="l"
        width="100%"
        data-showcase="activity-item-basic"
      >
        <ActivityItem
          activityIcon={<Comment24Regular />}
          activityDescription={
            <>
              <Link href="#activity-item-comment">Adele Vance</Link>
              <TypographyControl> commented on </TypographyControl>
              <TypographyControl fontWeight="semibold">Quarterly plan.docx</TypographyControl>
            </>
          }
          comments={
            <>
              <TypographyControl>The review is ready for </TypographyControl>
              <Link href="#activity-item-mention">@Marketing</Link>
              <TypographyControl>.</TypographyControl>
            </>
          }
          timeStamp="12 minutes ago"
        />

        <ActivityItem
          activityIcon={<Edit24Regular />}
          activityDescription={
            <>
              <Link href="#activity-item-editor">Diego Siciliani</Link>
              <TypographyControl> renamed </TypographyControl>
              <TypographyControl fontWeight="semibold">Launch brief.pptx</TypographyControl>
            </>
          }
          timeStamp={
            <Badge appearance="tint" color="informative">
              Today at 9:27 AM
            </Badge>
          }
        />

        <ActivityItem
          ref={focusableItemRef}
          id="activity-item-legacy-aliases"
          role="article"
          tabIndex={0}
          aria-label="Migration bot announcement"
          data-api="deprecated-aliases"
          activityIcon={<Megaphone24Regular />}
          activityDescriptionText="Migration bot posted a service announcement"
          commentText="The maintenance window begins Friday at 7 PM."
          timeStamp="Yesterday"
          style={{ outlineColor: tokens.colorBrandStroke1 }}
        />
      </Stack>
    </ShowcaseSection>
  );
};
