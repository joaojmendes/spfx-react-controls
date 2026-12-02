import { Button, Switch, tokens } from '@fluentui/react-components';
import {
  ArrowClockwise20Regular,
  Comment20Regular,
  Share20Regular,
} from '@fluentui/react-icons';
import {
  ActivityItem,
  Stack,
  TypographyControl,
} from '@spteck/spfx-react-controls';
import React from 'react';

import { ShowcaseSection } from '../../components/ShowcaseSection';
import activityItemCompactSource from './ActivityItemCompactShowcase.tsx.raw';

export const ActivityItemCompactShowcase: React.FC = () => {
  const [animateBeacon, setAnimateBeacon] = React.useState(true);
  const [animationKey, setAnimationKey] = React.useState(0);

  return (
    <ShowcaseSection
      title="Compact ActivityItem and Beacon"
      description="Compact activities use a single truncated line, overlap up to three personas, hide default comments and timestamps, and can play a themed beacon signal."
      code={activityItemCompactSource}
    >
      <Stack
        direction="vertical"
        gap="l"
        width="100%"
        data-showcase="activity-item-compact"
      >
        <Stack direction="horizontal" alignItems="center" gap="m" wrap>
          <Switch
            checked={animateBeacon}
            label="Beacon signal"
            onChange={(_, data) => {
              setAnimateBeacon(data.checked);
              setAnimationKey((currentKey) => currentKey + 1);
            }}
          />
          <Button
            appearance="subtle"
            icon={<ArrowClockwise20Regular />}
            onClick={() => setAnimationKey((currentKey) => currentKey + 1)}
          >
            <TypographyControl>Replay</TypographyControl>
          </Button>
        </Stack>

        <Stack
          direction="vertical"
          gap="m"
          width="100%"
          padding="m"
          style={{
            border: `1px solid ${tokens.colorNeutralStroke2}`,
            borderRadius: tokens.borderRadiusMedium,
          }}
        >
          <ActivityItem
            key={`icon-${animationKey}`}
            isCompact
            animateBeaconSignal={animateBeacon}
            beaconColorOne={tokens.colorPaletteGreenForeground1}
            beaconColorTwo={tokens.colorPaletteGreenBorderActive}
            activityIcon={<Comment20Regular />}
            activityDescription="Adele commented on a launch brief with a deliberately long title that truncates instead of changing the row height"
            comments="Hidden by the default compact comments renderer"
            timeStamp="Hidden by the default compact timestamp renderer"
          />

          <ActivityItem
            isCompact
            activityPersonas={[
              { key: 'adele', text: 'Adele Vance', imageInitials: 'AV', color: 'colorful' },
              { key: 'diego', text: 'Diego Siciliani', imageInitials: 'DS', color: 'colorful' },
              { key: 'megan', text: 'Megan Bowen', imageInitials: 'MB', color: 'colorful' },
              { key: 'alex', text: 'Alex Wilber', imageInitials: 'AW', color: 'colorful' },
            ]}
            activityDescription="Adele and three others shared the release checklist"
          />

          <ActivityItem
            isCompact
            activityIcon={<Share20Regular />}
            activityDescription="Megan shared Quarterly plan.docx"
          />
        </Stack>
      </Stack>
    </ShowcaseSection>
  );
};
