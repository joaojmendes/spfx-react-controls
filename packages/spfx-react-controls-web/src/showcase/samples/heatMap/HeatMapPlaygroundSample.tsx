import * as React from 'react';
import {
  Card,
  Field,
  Radio,
  RadioGroup,
  Slider,
  Switch,
} from '@fluentui/react-components';
import {
  HeatMap,
  Stack,
  TypographyControl,
  type HeatMapMonthPlacement,
} from '@spteck/spfx-react-controls';
import { HEAT_MAP_START_DATE, heatMapActivity } from './HeatMapSampleData';

export const HeatMapPlaygroundSample = (): React.ReactElement => {
  const [rectSize, setRectSize] = React.useState(14);
  const [space, setSpace] = React.useState(3);
  const [showLegend, setShowLegend] = React.useState(true);
  const [showWeekLabels, setShowWeekLabels] = React.useState(true);
  const [showMonthLabels, setShowMonthLabels] = React.useState(true);
  const [showTooltip, setShowTooltip] = React.useState(true);
  const [monthPlacement, setMonthPlacement] = React.useState<HeatMapMonthPlacement>('top');

  return (
    <Stack direction="vertical" gap="m" width="100%">
      <Card appearance="outline">
        <Stack direction="horizontal" gap="l" wrap alignItems="end">
          <Field label={`Cell size: ${rectSize}`} style={{ minWidth: 180 }}>
            <Slider
              min={8}
              max={24}
              value={rectSize}
              onChange={(_, data) => setRectSize(data.value)}
            />
          </Field>
          <Field label={`Cell spacing: ${space}`} style={{ minWidth: 180 }}>
            <Slider
              min={0}
              max={8}
              value={space}
              onChange={(_, data) => setSpace(data.value)}
            />
          </Field>
          <Field label="Month label position">
            <RadioGroup
              layout="horizontal"
              value={monthPlacement}
              onChange={(_, data) => setMonthPlacement(data.value as HeatMapMonthPlacement)}
            >
              <Radio value="top" label="Top" />
              <Radio value="bottom" label="Bottom" />
            </RadioGroup>
          </Field>
          <Switch
            checked={showLegend}
            label="Legend"
            onChange={(_, data) => setShowLegend(data.checked)}
          />
          <Switch
            checked={showWeekLabels}
            label="Week labels"
            onChange={(_, data) => setShowWeekLabels(data.checked)}
          />
          <Switch
            checked={showMonthLabels}
            label="Month labels"
            onChange={(_, data) => setShowMonthLabels(data.checked)}
          />
          <Switch
            checked={showTooltip}
            label="Tooltips"
            onChange={(_, data) => setShowTooltip(data.checked)}
          />
        </Stack>
      </Card>

      <TypographyControl as="span" fontSize="xs">
        Responsive SVG using {rectSize}px cells and {space}px spacing
      </TypographyControl>
      <HeatMap
        value={heatMapActivity}
        startDate={HEAT_MAP_START_DATE}
        rectSize={rectSize}
        space={space}
        legendCellSize={showLegend ? rectSize : 0}
        weekLabels={showWeekLabels ? undefined : false}
        monthLabels={showMonthLabels ? undefined : false}
        monthPlacement={monthPlacement}
        showTooltip={showTooltip}
        ariaLabel="Interactive heat map configuration"
      />
    </Stack>
  );
};
