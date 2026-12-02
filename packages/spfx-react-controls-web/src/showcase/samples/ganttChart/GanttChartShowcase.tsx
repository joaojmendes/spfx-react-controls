import React from 'react';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import {
  LocalizationProvider,
  Stack,
} from '@spteck/spfx-react-controls';
import {
  GanttChart,
  type GanttChartLink,
  type GanttChartTask,
} from '@spteck/spfx-react-controls/gantt';
import { useWebTheme } from '../../../providers/WebThemeContext';
import { ganttChartProps } from '../../data/componentProps';
import {
  ganttChartBasicCode,
  ganttChartEmptyCode,
  ganttChartLocalizedCode,
} from '../../data/ganttChartShowcaseCodeSamples';

const projectTasks: GanttChartTask[] = [
  {
    id: 1,
    text: 'Website rollout',
    start: new Date(2026, 0, 5),
    duration: 24,
    progress: 46,
    type: 'summary',
    open: true,
  },
  {
    id: 2,
    text: 'Discovery',
    start: new Date(2026, 0, 5),
    duration: 5,
    progress: 100,
    parent: 1,
  },
  {
    id: 3,
    text: 'Design',
    start: new Date(2026, 0, 12),
    duration: 7,
    progress: 75,
    parent: 1,
  },
  {
    id: 4,
    text: 'Build',
    start: new Date(2026, 0, 19),
    duration: 10,
    progress: 35,
    parent: 1,
  },
  {
    id: 5,
    text: 'Content migration',
    start: new Date(2026, 0, 26),
    duration: 4,
    progress: 20,
    parent: 1,
  },
  {
    id: 6,
    text: 'Launch readiness',
    start: new Date(2026, 1, 2),
    duration: 3,
    progress: 0,
    parent: 1,
  },
];

const projectLinks: GanttChartLink[] = [
  { id: 1, source: 2, target: 3, type: 'e2s' },
  { id: 2, source: 3, target: 4, type: 'e2s' },
  { id: 3, source: 4, target: 5, type: 'e2s' },
  { id: 4, source: 5, target: 6, type: 'e2s' },
];

export const GanttChartShowcase: React.FC = () => {
  const { isDarkTheme: isDark } = useWebTheme();

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="GanttChart"
        description="Reusable project timeline control with localized labels, scale presets, loading, empty, and error states."
      />

      <ShowcaseSection
        title="Project Timeline"
        description="Pass SVAR-compatible tasks and links, choose a scale preset, and select the columns you want visible."
        properties={ganttChartProps}
        code={ganttChartBasicCode}
      >
        <GanttChart
          title="Website rollout"
          tasks={projectTasks}
          links={projectLinks}
          scale="week"
          visibleColumns={['text', 'start', 'duration', 'progress']}
          height={560}
          isDarkTheme={isDark}
        />
      </ShowcaseSection>

      <ShowcaseSection
        title="Localized Labels"
        description="GanttChart reads the shared LocalizationProvider namespace, so column headers and states follow the active locale."
        code={ganttChartLocalizedCode}
      >
        <LocalizationProvider locale="pt">
          <GanttChart
            title="Lançamento do website"
            tasks={projectTasks}
            links={projectLinks}
            scale="day"
            visibleColumns={['text', 'start', 'end', 'progress']}
            height={520}
            isDarkTheme={isDark}
          />
        </LocalizationProvider>
      </ShowcaseSection>

      <ShowcaseSection
        title="Empty State"
        description="When no tasks are supplied, the control shows a localized empty state by default."
        code={ganttChartEmptyCode}
      >
        <GanttChart tasks={[]} height={360} isDarkTheme={isDark} />
      </ShowcaseSection>
    </Stack>
  );
};
