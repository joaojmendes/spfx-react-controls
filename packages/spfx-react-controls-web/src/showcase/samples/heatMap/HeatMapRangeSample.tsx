import * as React from 'react';
import { HeatMap, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import {
  HEAT_MAP_END_DATE,
  HEAT_MAP_START_DATE,
  heatMapActivity,
} from './HeatMapSampleData';

const weekLabels = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const monthLabels = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez',
];

export const HeatMapRangeSample = (): React.ReactElement => (
  <Stack direction="vertical" gap="s" width="100%">
    <TypographyControl as="p" fontSize="s">
      A fixed year keeps every requested date. The branded scrollbar belongs to the control, not
      the browser page. Setting legendCellSize to zero hides the legend.
    </TypographyControl>
    <HeatMap
      value={heatMapActivity}
      startDate={HEAT_MAP_START_DATE}
      endDate={HEAT_MAP_END_DATE}
      rectSize={16}
      space={4}
      legendCellSize={0}
      weekLabels={weekLabels}
      monthLabels={monthLabels}
      monthPlacement="bottom"
      locale="pt-PT"
      ariaLabel="Atividade anual de 2026"
    />
  </Stack>
);
