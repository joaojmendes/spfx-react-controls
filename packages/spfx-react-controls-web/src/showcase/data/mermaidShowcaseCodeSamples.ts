/*     MermaidDiagram Showcase — Code Samples     */

export const mermaidFlowchartCode = `import { MermaidDiagram } from '@spteck/spfx-react-controls';

<MermaidDiagram
  source={\`graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Do something]
    B -->|No| D[Do something else]
    C --> E[End]
    D --> E\`}
/>`;

export const mermaidSequenceCode = `import { MermaidDiagram } from '@spteck/spfx-react-controls';

<MermaidDiagram
  source={\`sequenceDiagram
    participant U as User
    participant C as Client
    participant S as Server
    participant DB as Database

    U->>C: Click button
    C->>S: API request
    S->>DB: Query data
    DB-->>S: Return results
    S-->>C: JSON response
    C-->>U: Render UI\`}
/>`;

export const mermaidClassDiagramCode = `import { MermaidDiagram } from '@spteck/spfx-react-controls';

// Theme auto-detects dark/light from Fluent UI provider
<MermaidDiagram
  source={\`classDiagram
    class IBaseProps {
      +string className
      +CSSProperties styles
      +string width
      +string height
    }
    class IMermaidDiagramProps {
      +string source
      +string url
      +MermaidTheme theme
      +boolean zoomable
      +onRendered() void
      +onError() void
    }
    IBaseProps <|-- IMermaidDiagramProps\`}
/>`;

export const mermaidFromUrlCode = `import { MermaidDiagram } from '@spteck/spfx-react-controls';

// Load a diagram from a remote .mmd file
<MermaidDiagram
  url="https://example.com/diagrams/architecture.mmd"
  theme="forest"
  onError={(err) => console.error('Failed:', err)}
/>`;

export const mermaidPieChartCode = `import { MermaidDiagram } from '@spteck/spfx-react-controls';

<MermaidDiagram
  source={\`pie title Project Time Distribution
    "Development" : 45
    "Testing" : 20
    "Design" : 15
    "Documentation" : 10
    "Meetings" : 10\`}
/>`;

export const mermaidGitGraphCode = `import { MermaidDiagram } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

<MermaidDiagram
  source={\`gitGraph
    commit
    commit
    branch feature
    checkout feature
    commit
    commit
    checkout main
    merge feature
    commit\`}
  theme="dark"
  backgroundColor={tokens.colorNeutralBackground5}
/>`;

export const mermaidZoomableCode = `import { MermaidDiagram } from '@spteck/spfx-react-controls';

<MermaidDiagram
  source={\`graph LR
    A --> B --> C --> D --> E\`}
  zoomable
  height={300}
/>`;

export const mermaidThemedCode = `import { MermaidDiagram, Stack } from '@spteck/spfx-react-controls';
import { Badge, tokens } from '@fluentui/react-components';

// Available themes: 'default' | 'neutral' | 'dark' | 'forest' | 'base'
const themes = ['default', 'neutral', 'dark', 'forest'];

<Stack direction="vertical" gap="m">
  {themes.map((t) => (
    <Stack key={t} direction="vertical" gap="xs">
      <Badge appearance="outline" size="small" color="informative">{t}</Badge>
      <MermaidDiagram
        source={\`graph LR
    A[Start] --> B[Process] --> C[End]\`}
        theme={t}
        backgroundColor={t === 'dark' ? tokens.colorNeutralBackground5 : undefined}
      />
    </Stack>
  ))}
</Stack>`;
