/*     SplitPane Showcase — Code Samples     */

export const splitPaneHorizontalCode = `import { SplitPane, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

<SplitPane
  direction="horizontal"
  defaultSize="40%"
  minSize={150}
  primaryContent={
    <Stack direction="vertical" gap="s" padding="m"
      style={{ background: tokens.colorNeutralBackground3, height: '100%' }}>
      <TypographyControl fontWeight="semibold" fontSize="m">Primary Pane</TypographyControl>
      <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
        Drag the handle to resize. Use arrow keys for keyboard control.
      </TypographyControl>
    </Stack>
  }
  secondaryContent={
    <Stack direction="vertical" gap="s" padding="m" style={{ height: '100%' }}>
      <TypographyControl fontWeight="semibold" fontSize="m">Secondary Pane</TypographyControl>
      <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
        This pane fills the remaining space automatically.
      </TypographyControl>
    </Stack>
  }
/>`;

export const splitPaneVerticalCode = `import { SplitPane, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

<SplitPane
  direction="vertical"
  defaultSize="30%"
  minSize={80}
  primaryContent={
    <Stack direction="vertical" gap="s" padding="m"
      style={{ background: tokens.colorNeutralBackground3, height: '100%' }}>
      <TypographyControl fontWeight="semibold" fontSize="m">Top Pane</TypographyControl>
      <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
        Resizable top section.
      </TypographyControl>
    </Stack>
  }
  secondaryContent={
    <Stack direction="vertical" gap="s" padding="m" style={{ height: '100%' }}>
      <TypographyControl fontWeight="semibold" fontSize="m">Bottom Pane</TypographyControl>
      <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
        Grows to fill remaining vertical space.
      </TypographyControl>
    </Stack>
  }
/>`;

export const splitPaneNestedCode = `import { SplitPane, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

<SplitPane
  direction="horizontal"
  defaultSize={220}
  minSize={150}
  primaryContent={
    <Stack direction="vertical" gap="s" padding="m"
      style={{ background: tokens.colorNeutralBackground3, height: '100%' }}>
      <TypographyControl fontWeight="semibold" fontSize="s">Sidebar</TypographyControl>
      {['Explorer', 'Search', 'Source Control', 'Extensions'].map((item) => (
        <TypographyControl key={item} fontSize="xs" color={tokens.colorNeutralForeground3}>
          {item}
        </TypographyControl>
      ))}
    </Stack>
  }
  secondaryContent={
    <SplitPane
      direction="vertical"
      defaultSize="60%"
      minSize={100}
      primaryContent={
        <Stack direction="vertical" gap="s" padding="m" style={{ height: '100%' }}>
          <TypographyControl fontWeight="semibold" fontSize="s">Editor</TypographyControl>
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            Main content area — like a code editor.
          </TypographyControl>
        </Stack>
      }
      secondaryContent={
        <Stack direction="vertical" gap="s" padding="m"
          style={{ background: tokens.colorNeutralBackground3, height: '100%' }}>
          <TypographyControl fontWeight="semibold" fontSize="s">Terminal</TypographyControl>
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            Bottom panel — like an integrated terminal.
          </TypographyControl>
        </Stack>
      }
    />
  }
/>`;

export const splitPaneConstraintsCode = `import { SplitPane, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

<SplitPane
  direction="horizontal"
  defaultSize="50%"
  minSize={200}
  maxSize={600}
  minSecondarySize={200}
  resizerSize={8}
  onResize={(size) => void('Resizing:', size)}
  onResizeEnd={(size) => void('Final size:', size)}
  primaryContent={
    <Stack direction="vertical" gap="s" padding="m"
      style={{ background: tokens.colorNeutralBackground3, height: '100%' }}>
      <TypographyControl fontWeight="semibold" fontSize="m">Constrained (200–600px)</TypographyControl>
      <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>Min: 200px, Max: 600px</TypographyControl>
    </Stack>
  }
  secondaryContent={
    <Stack direction="vertical" gap="s" padding="m" style={{ height: '100%' }}>
      <TypographyControl fontWeight="semibold" fontSize="m">Secondary (min 200px)</TypographyControl>
      <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>Cannot be smaller than 200px</TypographyControl>
    </Stack>
  }
/>`;

export const splitPaneFixedCode = `import { SplitPane, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

<SplitPane
  direction="horizontal"
  defaultSize="50%"
  resizable={false}
  primaryContent={
    <Stack direction="vertical" gap="s" padding="m"
      style={{ background: tokens.colorNeutralBackground3, height: '100%' }}>
      <TypographyControl fontWeight="semibold" fontSize="m">Fixed Left</TypographyControl>
      <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>No resize handle</TypographyControl>
    </Stack>
  }
  secondaryContent={
    <Stack direction="vertical" gap="s" padding="m" style={{ height: '100%' }}>
      <TypographyControl fontWeight="semibold" fontSize="m">Fixed Right</TypographyControl>
      <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>No resize handle</TypographyControl>
    </Stack>
  }
/>`;
