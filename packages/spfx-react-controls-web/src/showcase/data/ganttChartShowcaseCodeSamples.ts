export const ganttChartBasicCode = `import {
  GanttChart,
  type GanttChartLink,
  type GanttChartTask,
} from '@spteck/spfx-react-controls/gantt';

const tasks: GanttChartTask[] = [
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
];

const links: GanttChartLink[] = [
  { id: 1, source: 2, target: 3, type: 'e2s' },
  { id: 2, source: 3, target: 4, type: 'e2s' },
];

<GanttChart
  title="Website rollout"
  tasks={tasks}
  links={links}
  scale="week"
  visibleColumns={['text', 'start', 'duration', 'progress']}
  height={560}
/>;
`;

export const ganttChartLocalizedCode = `import {
  LocalizationProvider,
} from '@spteck/spfx-react-controls';
import { GanttChart } from '@spteck/spfx-react-controls/gantt';

<LocalizationProvider locale="pt">
  <GanttChart
    title="Lançamento do website"
    tasks={tasks}
    links={links}
    scale="day"
    visibleColumns={['text', 'start', 'end', 'progress']}
    height={520}
  />
</LocalizationProvider>;
`;

export const ganttChartEmptyCode = `import { GanttChart } from '@spteck/spfx-react-controls/gantt';

<GanttChart tasks={[]} height={360} />;
`;
