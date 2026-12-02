# GanttChart

Reusable Gantt chart control built on `@svar-ui/react-gantt`.

```tsx
import { GanttChart, type GanttChartTask } from "@spteck/react-controls-v2";

const tasks: GanttChartTask[] = [
  {
    id: 1,
    text: "Discovery",
    start: new Date(2026, 0, 5),
    duration: 5,
    progress: 80,
    type: "task",
  },
  {
    id: 2,
    text: "Build",
    start: new Date(2026, 0, 12),
    duration: 10,
    progress: 30,
    type: "summary",
    open: true,
  },
];

export const ProjectTimeline = (): JSX.Element => (
  <GanttChart
    title="Project timeline"
    tasks={tasks}
    scale="week"
    visibleColumns={["text", "start", "duration", "progress"]}
    height={720}
  />
);
```

The control accepts SVAR-compatible `tasks`, `links`, `columns`, `scales`, and
pass-through Gantt props/events. It loads the SVAR stylesheet and icon font by
default; set `loadStylesheets={false}` when your host app imports
`@svar-ui/react-gantt/all.css` itself.
