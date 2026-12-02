import { Link, tokens } from '@fluentui/react-components';
import { Person24Regular } from '@fluentui/react-icons';
import {
  ActivityItem,
  Stack,
  TypographyControl,
} from '@spteck/spfx-react-controls';
import React from 'react';

import { ShowcaseSection } from '../../components/ShowcaseSection';
import activityItemPersonaSource from './ActivityItemPersonaShowcase.tsx.raw';

const personaFrameStyle: React.CSSProperties = {
  padding: tokens.spacingVerticalM,
  border: `1px solid ${tokens.colorNeutralStroke2}`,
  borderRadius: tokens.borderRadiusMedium,
};

export const ActivityItemPersonaShowcase: React.FC = () => (
  <ShowcaseSection
    title="ActivityItem Personas"
    description="One actor uses a 32px avatar; multiple actors use a 16px cluster. Personas take precedence over icons and are capped at four in normal mode."
    code={activityItemPersonaSource}
  >
    <Stack
      direction="vertical"
      gap="l"
      width="100%"
      style={personaFrameStyle}
      data-showcase="activity-item-personas"
    >
      <ActivityItem
        activityPersonas={[
          {
            key: 'adele',
            text: 'Adele Vance',
            imageUrl: 'https://randomuser.me/api/portraits/women/44.jpg',
            imageAlt: 'Adele Vance',
          },
        ]}
        activityDescription={
          <>
            <Link href="#activity-item-adele">Adele Vance</Link>
            <TypographyControl> uploaded </TypographyControl>
            <TypographyControl fontWeight="semibold">Brand assets.zip</TypographyControl>
          </>
        }
        comments="The new campaign files are ready."
        timeStamp="23 minutes ago"
      />

      <ActivityItem
        activityPersonas={[
          { key: 'diego', text: 'Diego Siciliani', imageInitials: 'DS', color: 'colorful' },
          { key: 'megan', text: 'Megan Bowen', imageInitials: 'MB', color: 'colorful' },
        ]}
        activityIcon={<Person24Regular />}
        activityDescription={
          <>
            <TypographyControl fontWeight="semibold">Diego and Megan</TypographyControl>
            <TypographyControl> edited the launch plan</TypographyControl>
          </>
        }
        timeStamp="9:27 AM"
      />

      <ActivityItem
        activityPersonas={[
          { key: 'alex', text: 'Alex Wilber', imageInitials: 'AW', color: 'colorful' },
          { key: 'pradeep', text: 'Pradeep Gupta', imageInitials: 'PG', color: 'colorful' },
          { key: 'lydia', text: 'Lydia Bauer', imageInitials: 'LB', color: 'colorful' },
          { key: 'nestor', text: 'Nestor Wilke', imageInitials: 'NW', color: 'colorful' },
          { key: 'miriam', text: 'Miriam Graham', imageInitials: 'MG', color: 'colorful' },
          { key: 'isaiah', text: 'Isaiah Langer', imageInitials: 'IL', color: 'colorful' },
        ]}
        activityDescription={
          <>
            <TypographyControl fontWeight="semibold">Alex and 5 others</TypographyControl>
            <TypographyControl> reviewed the release checklist</TypographyControl>
          </>
        }
        timeStamp="Monday"
      />
    </Stack>
  </ShowcaseSection>
);
