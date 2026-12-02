import * as React from 'react';
import { Card, tokens } from '@fluentui/react-components';
import { HeatMap, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { HEAT_MAP_START_DATE, heatMapActivity } from './HeatMapSampleData';

export const HeatMapBasicSample = (): React.ReactElement => (
  <Card appearance="outline" size="large">
    <Stack direction="vertical" gap="s" width="100%">
      <TypographyControl as="h2" fontSize="l" fontWeight="semibold">
        Team contributions
      </TypographyControl>
      <TypographyControl as="p" fontSize="s" color={tokens.colorNeutralForeground2}>
        The default scale comes from the active Fluent UI brand theme. Resize the page to see the
        number of weeks adapt without a layout shift.
      </TypographyControl>
      <HeatMap
        value={heatMapActivity}
        startDate={HEAT_MAP_START_DATE}
        ariaLabel="Team contributions during 2026"
      />
    </Stack>
  </Card>
);
