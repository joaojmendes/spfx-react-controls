import React, { useCallback, useState } from "react";
import {
  tokens,
  Avatar,
  Body1,
  Caption1,
  Subtitle2,
  Divider,
} from "@fluentui/react-components";
import { PageHeader } from "../../components/PageHeader";
import { ShowcaseSection } from "../../components/ShowcaseSection";
import {
  cardProps,
  adaptiveCardHostProps,
  contentRendererProps,
  markdownRendererProps,
  livePersonaProps,
} from '../../data/componentProps';
import { ErrorBoundary } from "../../components/ErrorBoundary";
import { Stack } from "@spteck/spfx-react-controls";
import { useWebTheme } from "../../../providers/WebThemeContext";
import {
  Card as RCCard,
  MarkdownRenderer,
  ContentRenderer,
  AdaptiveCardHost,
  AdaptiveCardHostThemeType,
  ContentType,
  LivePersona,
  TypographyControl,
} from "@spteck/spfx-react-controls";
import {
  sampleAdaptiveCard,
  sampleMarkdown,
} from '../../data/dataShowcaseData';
import {
  cardCode,
  adaptiveCardHostCode,
  contentRendererCode,
  markdownRendererCode,
  livePersonaCode,
} from '../../data/dataShowcaseCodeSamples';

/* ───────── Component ───────── */

export const DataShowcase: React.FC = () => {
  const { theme } = useWebTheme();
  const [actionLog, setActionLog] = useState<string[]>([]);

  const handleAdaptiveCardAction = useCallback((action: any) => {
    setActionLog((prev) => [
      ...prev,
      `Action: ${action.type} — ${action.title ?? ""} ${action.url ?? JSON.stringify(action.data ?? "")}`,
    ]);
  }, []);

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Data Display"
        description="Components for presenting data — Card, AdaptiveCardHost, ContentRenderer, MarkdownRenderer, and LivePersona."
      />

      {/* ─── Card ─── */}
      <ShowcaseSection
        title="Card"
        description="Fluent UI Card wrapper with built-in header, body, footer, and preview slots."
        properties={cardProps}
        code={cardCode}
      >
        <Stack direction="vertical" style={{ maxWidth: 380 }}>
          <RCCard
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
        </Stack>
      </ShowcaseSection>

      {/* ─── AdaptiveCardHost ─── */}
      <ShowcaseSection
        title="AdaptiveCardHost"
        description="Renders Adaptive Card JSON payloads with Fluent UI styling, actions, and templating support."
        properties={adaptiveCardHostProps}
        code={adaptiveCardHostCode}
      >
        <Stack direction="vertical" style={{ maxWidth: 480 }}>
          <AdaptiveCardHost
            card={sampleAdaptiveCard}
            theme={theme}
            themeType={AdaptiveCardHostThemeType.SharePoint}
            onInvokeAction={handleAdaptiveCardAction}
            onError={(error) => console.error("AdaptiveCardHost error:", error)}
          />
          {actionLog.length > 0 && (
            <Stack
              direction="vertical"
              gap="xs"
              padding="m"
              style={{
                marginTop: 12,
                borderRadius: 8,
                background: tokens.colorNeutralBackground3,
              }}
            >
              <Caption1 style={{ color: tokens.colorNeutralForeground3 }}>
                Action Log:
              </Caption1>
              {actionLog.map((log, i) => (
                <Body1
                  key={i}
                  block
                  style={{ fontFamily: "monospace", fontSize: 12 }}
                >
                  {log}
                </Body1>
              ))}
            </Stack>
          )}
        </Stack>
      </ShowcaseSection>

      {/* ─── ContentRenderer ─── */}
      <ShowcaseSection
        title="ContentRenderer"
        description="Auto-detects content type (plain text, HTML, Markdown, Adaptive Card) and renders with the right engine."
        properties={contentRendererProps}
        code={contentRendererCode}
      >
        <Stack direction="vertical" gap="l">
          <Stack direction="vertical" gap="s">
            <Subtitle2>Plain Text</Subtitle2>
            <Stack
              direction="vertical"
              padding="m"
               background={tokens.colorNeutralBackground3}
              style={{
                borderRadius: 8,
                 
              }}
            >
              <ContentRenderer content="Hello, this is plain text rendered by ContentRenderer!" />
            </Stack>
          </Stack>
          <Divider />
          <Stack direction="vertical" gap="s">
            <Subtitle2>Markdown</Subtitle2>
            <Stack
              direction="vertical"
              padding="m"
              background={tokens.colorNeutralBackground3}
              style={{
                borderRadius: 8,
                
              }}
            >
              <ContentRenderer
                content={
                  "## Markdown Heading\n\nThis is **bold** and this is *italic*.\n\n- Item A\n- Item B\n- Item C"
                }
              />
            </Stack>
          </Stack>
          <Divider />
          <Stack direction="vertical" gap="s">
            <Subtitle2>HTML</Subtitle2>
            <Stack
              direction="vertical"
              padding="m"
               background={tokens.colorNeutralBackground3}
              style={{
                borderRadius: 8,
                
              }}
            >
              <ContentRenderer content="<h3 style='margin:0'>HTML Content</h3><p>Rendered from an <b>HTML</b> string with <em>rich formatting</em>.</p>" />
            </Stack>
          </Stack>
          <Divider />
          <Stack direction="vertical" gap="s">
            <Subtitle2>Adaptive Card (via AdaptiveCardHost)</Subtitle2>
            <ErrorBoundary fallbackMessage="ContentRenderer could not render the Adaptive Card payload.">
              <Stack
                direction="vertical"
                padding="m"
                style={{
                  borderRadius: 8,
                  background: tokens.colorNeutralBackground3,
                  maxWidth: 480,
                }}
              >
                <ContentRenderer
                  content={sampleAdaptiveCard}
                  forceType={ContentType.ADAPTIVE_CARD}
                  fluentTheme={theme}
                  onAdaptiveCardAction={() => undefined}
                />
              </Stack>
            </ErrorBoundary>
          </Stack>
        </Stack>
      </ShowcaseSection>

      {/* ─── MarkdownRenderer ─── */}
      <ShowcaseSection
        title="MarkdownRenderer"
        description="Renders Markdown content to styled HTML with syntax highlighting."
        properties={markdownRendererProps}
        code={markdownRendererCode}
      >
        <Stack direction="vertical" style={{ maxWidth: 600 }}>
          <MarkdownRenderer content={sampleMarkdown} />
        </Stack>
      </ShowcaseSection>

      {/* ─── LivePersona ─── */}
      <ShowcaseSection
        title="LivePersona"
        description="Wraps content with a person hover card. In non-SPFx environments, renders the template directly. In SPFx, shows the SharePoint live persona card on hover."
        properties={livePersonaProps}
        code={livePersonaCode}
      >
        <Stack direction="horizontal" gap="l">
          <LivePersona
            upn="adele@contoso.com"
            template={
              <Stack
                direction="horizontal"
                gap="s"
                alignItems="center"
                padding="s"
                style={{
                  borderRadius: 8,
                  backgroundColor: tokens.colorNeutralBackground3,
                  border: `1px solid ${tokens.colorNeutralStroke2}`,
                }}
              >
                <Avatar name="Adele Vance" image={{ src: 'https://i.pravatar.cc/150?u=adele' }} size={32} />
                <Stack direction="vertical" gap="none">
                  <TypographyControl fontWeight="semibold" fontSize="xs">Adele Vance</TypographyControl>
                  <TypographyControl fontSize={tokens.fontSizeBase100} color={tokens.colorNeutralForeground3}>Product Manager</TypographyControl>
                </Stack>
              </Stack>
            }
          />
          <LivePersona
            upn="alex@contoso.com"
            template={
              <Stack
                direction="horizontal"
                gap="s"
                alignItems="center"
                padding="s"
                style={{
                  borderRadius: 8,
                  backgroundColor: tokens.colorNeutralBackground3,
                  border: `1px solid ${tokens.colorNeutralStroke2}`,
                }}
              >
                <Avatar name="Alex Wilber" image={{ src: 'https://i.pravatar.cc/150?u=alex' }} size={32} />
                <Stack direction="vertical" gap="none">
                  <TypographyControl fontWeight="semibold" fontSize="xs">Alex Wilber</TypographyControl>
                  <TypographyControl fontSize={tokens.fontSizeBase100} color={tokens.colorNeutralForeground3}>UX Designer</TypographyControl>
                </Stack>
              </Stack>
            }
          />
          <LivePersona
            upn="allan@contoso.com"
            template={
              <Stack
                direction="horizontal"
                gap="s"
                alignItems="center"
                padding="s"
                style={{
                  borderRadius: 8,
                  backgroundColor: tokens.colorNeutralBackground3,
                  border: `1px solid ${tokens.colorNeutralStroke2}`,
                }}
              >
                <Avatar name="Allan Deyoung" image={{ src: 'https://i.pravatar.cc/150?u=allan' }} size={32} />
                <Stack direction="vertical" gap="none">
                  <TypographyControl fontWeight="semibold" fontSize="xs">Allan Deyoung</TypographyControl>
                  <TypographyControl fontSize={tokens.fontSizeBase100} color={tokens.colorNeutralForeground3}>Engineer</TypographyControl>
                </Stack>
              </Stack>
            }
          />
        </Stack>
      </ShowcaseSection>

    </Stack>
  );
};
