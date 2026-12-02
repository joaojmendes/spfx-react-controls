/*     Data Showcase — Code Samples     */

export const cardCode = `import { Card, Stack } from '@spteck/spfx-react-controls';
import { Body1, Caption1, tokens } from '@fluentui/react-components';

<Stack direction="vertical" style={{ maxWidth: 380 }}>
  <Card
    cardHeader="Project Alpha"
    cardHeaderDescription="Engineering · Active"
    cardBody={
      <Body1 style={{ color: tokens.colorNeutralForeground2 }}>
        This card shows project details with a structured layout using
        header, body, and footer slots.
      </Body1>
    }
    cardFooterContent={
      <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>
        Last updated: today
      </Caption1>
    }
  />
</Stack>`;

export const adaptiveCardHostCode = `import { AdaptiveCardHost, AdaptiveCardHostThemeType, Stack } from '@spteck/spfx-react-controls';
import { Body1, Caption1, tokens } from '@fluentui/react-components';

const [actionLog, setActionLog] = useState<string[]>([]);

const sampleAdaptiveCard = {
  type: 'AdaptiveCard',
  $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
  version: '1.5',
  body: [
    {
      type: 'ColumnSet',
      columns: [
        {
          type: 'Column', width: 'auto',
          items: [{ type: 'Image', url: 'https://i.pravatar.cc/80?img=12', size: 'Small', style: 'Person' }],
        },
        {
          type: 'Column', width: 'stretch',
          items: [
            { type: 'TextBlock', text: 'Joao Mendes', weight: 'Bolder', size: 'Medium', wrap: true },
            { type: 'TextBlock', text: 'Senior Software Engineer', spacing: 'None', isSubtle: true, wrap: true },
          ],
        },
      ],
    },
    {
      type: 'FactSet',
      facts: [
        { title: 'Department', value: 'Engineering' },
        { title: 'Location', value: 'Lisbon, Portugal' },
        { title: 'Email', value: 'joao@spteck.com' },
      ],
    },
  ],
  actions: [
    { type: 'Action.OpenUrl', title: 'View Profile', url: 'https://github.com/joaojmendes' },
    { type: 'Action.Submit', title: 'Send Message', data: { action: 'sendMessage' } },
  ],
};

<Stack direction="vertical" style={{ maxWidth: 480 }}>
  <AdaptiveCardHost
    card={sampleAdaptiveCard}
    theme={theme}
    themeType={AdaptiveCardHostThemeType.SharePoint}
    onInvokeAction={handleAdaptiveCardAction}
    onError={(error) => console.error('AdaptiveCardHost error:', error)}
  />
  {actionLog.length > 0 && (
    <Stack direction="vertical" gap="xs" padding="m"
      style={{ marginTop: 12, borderRadius: 8, background: tokens.colorNeutralBackground3 }}>
      <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>Action Log:</Caption1>
      {actionLog.map((log, i) => (
        <Body1 key={i} block style={{ fontFamily: 'monospace', fontSize: 12 }}>{log}</Body1>
      ))}
    </Stack>
  )}
</Stack>`;

export const contentRendererCode = `import { ContentRenderer, ContentType, Stack } from '@spteck/spfx-react-controls';
import { Subtitle2, Divider, tokens } from '@fluentui/react-components';

<Stack direction="vertical" gap="l">
  <Stack direction="vertical" gap="s">
    <Subtitle2>Plain Text</Subtitle2>
    <Stack direction="vertical" padding="m" background={tokens.colorNeutralBackground3}
      style={{ borderRadius: 8 }}>
      <ContentRenderer content="Hello, this is plain text rendered by ContentRenderer!" />
    </Stack>
  </Stack>
  <Divider />
  <Stack direction="vertical" gap="s">
    <Subtitle2>Markdown</Subtitle2>
    <Stack direction="vertical" padding="m" background={tokens.colorNeutralBackground3}
      style={{ borderRadius: 8 }}>
      <ContentRenderer
        content={"## Markdown Heading\\n\\nThis is **bold** and this is *italic*.\\n\\n- Item A\\n- Item B\\n- Item C"}
      />
    </Stack>
  </Stack>
  <Divider />
  <Stack direction="vertical" gap="s">
    <Subtitle2>HTML</Subtitle2>
    <Stack direction="vertical" padding="m" background={tokens.colorNeutralBackground3}
      style={{ borderRadius: 8 }}>
      <ContentRenderer content="<h3 style='margin:0'>HTML Content</h3><p>Rendered from an <b>HTML</b> string with <em>rich formatting</em>.</p>" />
    </Stack>
  </Stack>
  <Divider />
  <Stack direction="vertical" gap="s">
    <Subtitle2>Adaptive Card (via AdaptiveCardHost)</Subtitle2>
    <Stack direction="vertical" padding="m"
      style={{ borderRadius: 8, background: tokens.colorNeutralBackground3, maxWidth: 480 }}>
      <ContentRenderer
        content={sampleAdaptiveCard}
        forceType={ContentType.ADAPTIVE_CARD}
        fluentTheme={theme}
        onAdaptiveCardAction={(action) => void('ContentRenderer action:', action)}
      />
    </Stack>
  </Stack>
</Stack>`;

export const markdownRendererCode = `import { MarkdownRenderer, Stack } from '@spteck/spfx-react-controls';

const sampleMarkdown = \`## Hello Markdown

This is rendered with **MarkdownRenderer**.

- Item one
- Item two
- Item three

\\\`\\\`\\\`typescript
const greeting = "Hello from code!";
void(greeting);
\\\`\\\`\\\`
\`;

<Stack direction="vertical" style={{ maxWidth: 600 }}>
  <MarkdownRenderer content={sampleMarkdown} />
</Stack>`;

export const livePersonaCode = `import { LivePersona, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import { Avatar, tokens } from '@fluentui/react-components';

<Stack direction="horizontal" gap="l">
  <LivePersona
    upn="adele@contoso.com"
    template={
      <Stack direction="horizontal" gap="s" alignItems="center" padding="s"
        style={{ borderRadius: 8, backgroundColor: tokens.colorNeutralBackground3,
          border: \`1px solid \${tokens.colorNeutralStroke2}\` }}>
        <Avatar name="Adele Vance" image={{ src: 'https://i.pravatar.cc/150?u=adele' }} size={32} />
        <Stack direction="vertical" gap="none">
          <TypographyControl fontWeight="semibold" fontSize="xs">Adele Vance</TypographyControl>
          <TypographyControl fontSize={tokens.fontSizeBase100} color={tokens.colorNeutralForeground3}>
            Product Manager
          </TypographyControl>
        </Stack>
      </Stack>
    }
  />
  <LivePersona
    upn="alex@contoso.com"
    template={
      <Stack direction="horizontal" gap="s" alignItems="center" padding="s"
        style={{ borderRadius: 8, backgroundColor: tokens.colorNeutralBackground3,
          border: \`1px solid \${tokens.colorNeutralStroke2}\` }}>
        <Avatar name="Alex Wilber" image={{ src: 'https://i.pravatar.cc/150?u=alex' }} size={32} />
        <Stack direction="vertical" gap="none">
          <TypographyControl fontWeight="semibold" fontSize="xs">Alex Wilber</TypographyControl>
          <TypographyControl fontSize={tokens.fontSizeBase100} color={tokens.colorNeutralForeground3}>
            UX Designer
          </TypographyControl>
        </Stack>
      </Stack>
    }
  />
  <LivePersona
    upn="allan@contoso.com"
    template={
      <Stack direction="horizontal" gap="s" alignItems="center" padding="s"
        style={{ borderRadius: 8, backgroundColor: tokens.colorNeutralBackground3,
          border: \`1px solid \${tokens.colorNeutralStroke2}\` }}>
        <Avatar name="Allan Deyoung" image={{ src: 'https://i.pravatar.cc/150?u=allan' }} size={32} />
        <Stack direction="vertical" gap="none">
          <TypographyControl fontWeight="semibold" fontSize="xs">Allan Deyoung</TypographyControl>
          <TypographyControl fontSize={tokens.fontSizeBase100} color={tokens.colorNeutralForeground3}>
            Engineer
          </TypographyControl>
        </Stack>
      </Stack>
    }
  />
</Stack>`;
