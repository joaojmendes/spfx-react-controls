import * as React from 'react';
import { MessageBar, MessageBarBody, tokens } from '@fluentui/react-components';
import {
  HeatMap,
  Stack,
  TypographyControl,
  type HeatMapDay,
} from '@spteck/spfx-react-controls';
import { HEAT_MAP_START_DATE, heatMapActivity } from './HeatMapSampleData';

export const HeatMapSelectionSample = (): React.ReactElement => {
  const [selectedDate, setSelectedDate] = React.useState('2026/3/21');
  const activateDay = React.useCallback((day: HeatMapDay): void => {
    setSelectedDate(day.date);
  }, []);

  return (
    <Stack direction="vertical" gap="m" width="100%">
      <MessageBar intent="info">
        <MessageBarBody>
          <TypographyControl as="span" fontSize="xs">
            Selected day: {selectedDate}. Select a cell with the mouse, Enter, or Space.
          </TypographyControl>
        </MessageBarBody>
      </MessageBar>

      <HeatMap
        value={heatMapActivity}
        startDate={HEAT_MAP_START_DATE}
        rectSize={15}
        space={4}
        onDayActivate={activateDay}
        getTooltipContent={(day) => `${day.count} commits on ${day.date}`}
        getDayAriaLabel={(day) => `Select ${day.date}, ${day.count} commits`}
        rectRender={(props, day) => {
          const isSelected = day.date === selectedDate;

          return (
            <rect
              {...props}
              rx={4}
              aria-pressed={isSelected}
              data-selected={isSelected ? 'true' : undefined}
              stroke={isSelected ? tokens.colorBrandStroke1 : undefined}
              strokeWidth={isSelected ? tokens.strokeWidthThick : undefined}
            />
          );
        }}
        legendRender={(props) => <rect {...props} rx={4} />}
        svgProps={{ id: 'selectable-heat-map' }}
        ariaLabel="Selectable contribution heat map"
      />
    </Stack>
  );
};
