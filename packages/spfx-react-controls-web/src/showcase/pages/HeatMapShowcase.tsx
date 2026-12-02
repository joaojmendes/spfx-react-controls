import * as React from 'react';
import { Stack } from '@spteck/spfx-react-controls';
import { PageHeader } from '../components/PageHeader';
import { ShowcaseSection } from '../components/ShowcaseSection';
import { heatMapProps } from '../data/componentProps';
import { HeatMapBasicSample } from '../samples/heatMap/HeatMapBasicSample';
import { HeatMapPaletteSample } from '../samples/heatMap/HeatMapPaletteSample';
import { HeatMapPlaygroundSample } from '../samples/heatMap/HeatMapPlaygroundSample';
import { HeatMapRangeSample } from '../samples/heatMap/HeatMapRangeSample';
import { HeatMapSelectionSample } from '../samples/heatMap/HeatMapSelectionSample';
import basicCode from '../samples/heatMap/HeatMapBasicSample.tsx.raw';
import paletteCode from '../samples/heatMap/HeatMapPaletteSample.tsx.raw';
import playgroundCode from '../samples/heatMap/HeatMapPlaygroundSample.tsx.raw';
import rangeCode from '../samples/heatMap/HeatMapRangeSample.tsx.raw';
import selectionCode from '../samples/heatMap/HeatMapSelectionSample.tsx.raw';
import sampleDataCode from '../samples/heatMap/HeatMapSampleData.ts.raw';

const withData = (sampleCode: string): string => `${sampleDataCode}\n\n${sampleCode}`;

export const HeatMapShowcase = (): React.ReactElement => (
  <Stack direction="vertical" gap="l">
    <PageHeader
      title="HeatMap"
      description="A Fluent UI 9 calendar heat map for SPFx. It supports responsive and fixed ranges, theme-aware scales, tooltips, keyboard interaction, custom cells, and legends."
    />

    <ShowcaseSection
      title="Responsive Fluent heat map"
      description="The default palette follows the active Fluent brand theme and every day receives an accessible Fluent tooltip."
      properties={heatMapProps}
      code={withData(basicCode)}
      previewStyle={{ width: '100%' }}
    >
      <HeatMapBasicSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Complete layout playground"
      description="Configure cell size, spacing, legend visibility, week and month labels, tooltip behavior, and month placement with Fluent UI controls."
      code={withData(playgroundCode)}
      previewStyle={{ width: '100%' }}
    >
      <HeatMapPlaygroundSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Dynamic palettes and rounded cells"
      description="Pass a color array for automatic thresholds or an object to map exact count thresholds, then forward native SVG rectangle properties."
      code={withData(paletteCode)}
      previewStyle={{ width: '100%' }}
    >
      <HeatMapPaletteSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Selection and composed renderers"
      description="Custom day and legend renderers preserve the control layout while activation works with click, Enter, and Space."
      code={withData(selectionCode)}
      previewStyle={{ width: '100%' }}
    >
      <HeatMapSelectionSample />
    </ShowcaseSection>

    <ShowcaseSection
      title="Fixed range, custom labels, and hidden legend"
      description="Fixed ranges retain every date and use the control's internal brand-colored scrollbar when the calendar is wider than its host."
      code={withData(rangeCode)}
      previewStyle={{ width: '100%' }}
    >
      <HeatMapRangeSample />
    </ShowcaseSection>

  </Stack>
);
