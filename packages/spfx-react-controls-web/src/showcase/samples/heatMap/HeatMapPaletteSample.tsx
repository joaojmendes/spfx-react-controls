import * as React from 'react';
import { Card, tokens } from '@fluentui/react-components';
import { HeatMap, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { HEAT_MAP_START_DATE, heatMapActivity } from './HeatMapSampleData';

const dynamicPalette = [
  tokens.colorNeutralBackground3,
  tokens.colorPaletteSeafoamBackground2,
  tokens.colorPaletteSeafoamForeground2,
  tokens.colorPaletteSeafoamBorderActive,
];

const thresholdPalette = {
  0: tokens.colorNeutralBackground3,
  5: tokens.colorPaletteBerryBackground1,
  10: tokens.colorPaletteBerryBackground2,
  15: tokens.colorPaletteBerryBackground3,
  20: tokens.colorPaletteBerryForeground2,
  25: tokens.colorPaletteBerryBorderActive,
};

export const HeatMapPaletteSample = (): React.ReactElement => (
  <Stack direction="horizontal" gap="l" wrap width="100%">
    <Card appearance="outline" size="large" style={{ flex: '1 1 420px' }}>
      <Stack direction="vertical" gap="s" width="100%">
        <TypographyControl as="h3" fontSize="m" fontWeight="semibold">
          Dynamic color array
        </TypographyControl>
        <HeatMap
          value={heatMapActivity}
          startDate={HEAT_MAP_START_DATE}
          panelColors={dynamicPalette}
          rectProps={{ rx: 4 }}
          legendProps={{ rx: 4 }}
          weekLabels={false}
          ariaLabel="Seafoam contribution heat map"
        />
      </Stack>
    </Card>

    <Card appearance="outline" size="large" style={{ flex: '1 1 420px' }}>
      <Stack direction="vertical" gap="s" width="100%">
        <TypographyControl as="h3" fontSize="m" fontWeight="semibold">
          Explicit count thresholds
        </TypographyControl>
        <HeatMap
          value={heatMapActivity}
          startDate={HEAT_MAP_START_DATE}
          panelColors={thresholdPalette}
          rectSize={13}
          space={3}
          weekLabels={false}
          ariaLabel="Berry contribution heat map"
        />
      </Stack>
    </Card>
  </Stack>
);
