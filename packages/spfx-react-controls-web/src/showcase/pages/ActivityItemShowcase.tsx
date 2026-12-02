import { Stack } from '@spteck/spfx-react-controls';
import React from 'react';

import { ActivityItemBasicShowcase } from '../samples/activityItem/ActivityItemBasicShowcase';
import { ActivityItemCompactShowcase } from '../samples/activityItem/ActivityItemCompactShowcase';
import { ActivityItemCustomizationShowcase } from '../samples/activityItem/ActivityItemCustomizationShowcase';
import { ActivityItemPersonaShowcase } from '../samples/activityItem/ActivityItemPersonaShowcase';
import { PageHeader } from '../components/PageHeader';

export const ActivityItemShowcase: React.FC = () => (
  <Stack direction="vertical" gap="l">
    <PageHeader
      title="ActivityItem"
      description="Fluent UI v9 activity feed items with icon or persona identity, rich content, compact signals, renderer overrides, and Emotion style slots."
    />
    <ActivityItemBasicShowcase />
    <ActivityItemPersonaShowcase />
    <ActivityItemCompactShowcase />
    <ActivityItemCustomizationShowcase />
  </Stack>
);
