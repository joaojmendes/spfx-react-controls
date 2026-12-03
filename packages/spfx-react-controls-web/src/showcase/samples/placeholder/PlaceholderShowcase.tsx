import React, { useState } from "react";
import { Badge, Button, Link, makeStyles, tokens } from "@fluentui/react-components";
import { News24Regular, Person24Regular } from "@fluentui/react-icons";
import { PageHeader } from "../../components/PageHeader";
import { ShowcaseSection } from "../../components/ShowcaseSection";
import { Placeholder, Stack } from "@spteck/spfx-react-controls";
import { placeholderProps } from "../../data/componentProps";

const useStyles = makeStyles({
  host: {
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacingVerticalXL,
  },
});

const pnpStyleCode = `<Placeholder
  iconName="Edit"
  iconText="Configure your web part"
  description="Please configure the web part."
  buttonLabel="Configure"
  onConfigure={openPropertyPane}
/>`;

const centeredCode = `<Placeholder
  variant="centered"
  iconName="Page"
  iconText="No documents yet"
  description="Upload the first document to start collaborating. The placeholder adapts to the active SharePoint theme."
  badge={<Badge appearance="tint" color="brand">Not configured</Badge>}
  onConfigure={openUpload}
/>`;

const compactCode = `<Placeholder
  variant="compact"
  size="small"
  iconName="Settings"
  iconText="Filter this view"
  description="Choose a filter to narrow down the results."
  onConfigure={openFilterPanel}
/>`;

const modernCode = `<Placeholder
  icon={<News24Regular />}
  iconText="Connect your news source"
  description="Pick a site to show its latest news here. The icon tile, orbs and hover elevation are all driven by Fluent UI tokens."
  badge={<Badge appearance="tint" color="brand">Beta</Badge>}
  buttonLabel="Choose a site"
  footer={<Button appearance="subtle">Learn more</Button>}
  onConfigure={openSitesPicker}
/>`;

const sizesCode = `// Small
<Placeholder size="small" iconName="Add" iconText="Add a list item" description="Start building your list." onConfigure={onAdd} />

// Medium (default)
<Placeholder iconName="Settings" iconText="Configure this section" description="Pick the options for this web part." onConfigure={onConfigure} />

// Large
<Placeholder size="large" iconName="Page" iconText="Welcome to your new intranet" description="Set up the home experience for your organization." buttonLabel="Get started" onConfigure={onStart} />`;

const readModeCode = `// Hide the button when the page is in read mode
<Placeholder
  iconName="Settings"
  iconText="This web part needs attention"
  description="Open the tool pane in edit mode to configure it."
  hideButton={displayMode === DisplayMode.Read}
  onConfigure={openPropertyPane}
/>`;

export const PlaceholderShowcase: React.FC = () => {
  const styles = useStyles();
  const [configured, setConfigured] = useState(false);

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Placeholder"
        description="Modern Fluent UI 9 empty state for web parts and sections that still have to be configured — the evolution of the classic PnP Placeholder. Composed from the library's Stack, TypographyControl and CustomTooltip controls, it supports PnP-style props (iconName, iconText, description, buttonLabel, hideButton, onConfigure, contentClassName) plus variants, sizes, badge and footer slots."
      />

      <div className={styles.host}>
        {/* ─── PnP-style ─── */}
        <ShowcaseSection
          title="Classic — PnP-compatible"
          description="Drop-in replacement for the PnP Placeholder: same props, Fluent 2 look. Clicking Configure resolves the configured state and flips the placeholder to a ready section."
          properties={placeholderProps}
          code={pnpStyleCode}
        >
          {configured ? (
            <Stack
              direction="vertical"
              gap="s"
              style={{
                padding: 32,
                border: `1px solid ${tokens.colorNeutralStroke2}`,
                borderRadius: tokens.borderRadiusLarge,
                background: tokens.colorNeutralBackground1,
              }}
            >
              <Badge appearance="filled" color="subtle">Ready</Badge>
              <strong>Everything is configured. 🎉</strong>
              <Button appearance="outline" onClick={() => setConfigured(false)}>
                Reset demo
              </Button>
            </Stack>
          ) : (
            <Placeholder
              iconName="Edit"
              iconText="Configure your web part"
              description="Please configure the web part."
              buttonLabel="Configure"
              onConfigure={() => setConfigured(true)}
            />
          )}
        </ShowcaseSection>

        {/* ─── Centered + badge ─── */}
        <ShowcaseSection
          title="Centered with badge"
          description="Vertical and centered — the classic empty-state look, modernized with a badge slot, brand orbs and an entrance animation."
          code={centeredCode}
        >
          <Placeholder
            variant="centered"
            iconName="Page"
            iconText="No documents yet"
            description="Upload the first document to start collaborating. The placeholder adapts to the active SharePoint theme, light or dark."
            badge={
              <Badge appearance="tint" color="brand">
                Not configured
              </Badge>
            }
            onConfigure={() => setConfigured(true)}
          />
        </ShowcaseSection>


        {/* ─── Compact ─── */}
        <ShowcaseSection
          title="Compact"
          description="Single row with a truncated description — ideal for side rails, tool panes and narrow zones."
          code={compactCode}
        >
          <Placeholder
            variant="compact"
            size="small"
            iconName="Settings"
            iconText="Filter this view"
            description="Choose a filter to narrow down the results."
            onConfigure={() => setConfigured(true)}
          />
        </ShowcaseSection>

        {/* ─── Modern composition ─── */}
        <ShowcaseSection
          title="Modern composition"
          description="Custom Fluent icon, badge, footer slot and optional actions — everything composed from the library's own controls."
          code={modernCode}
        >
          <Placeholder
            icon={<News24Regular />}
            iconText="Connect your news source"
            description="Pick a site to show its latest news here. The icon tile, orbs and hover elevation are all driven by Fluent UI tokens."
            badge={
              <Badge appearance="tint" color="brand">
                Beta
              </Badge>
            }
            buttonLabel="Choose a site"
            footer={
              <Button appearance="subtle" icon={<Person24Regular />}>
                Learn more
              </Button>
            }
            onConfigure={() => setConfigured(true)}
          />
        </ShowcaseSection>

        {/* ─── Sizes ─── */}
        <ShowcaseSection
          title="Sizes"
          description="Three density presets — small, medium (default) and large — that scale padding, icon tile, icon and gaps."
          code={sizesCode}
        >
          <Stack direction="vertical" gap="l">
            <Placeholder
              size="small"
              iconName="Add"
              iconText="Add a list item"
              description="Start building your list."
              onConfigure={() => setConfigured(true)}
            />
            <Placeholder
              iconName="Settings"
              iconText="Configure this section"
              description="Pick the options for this web part."
              onConfigure={() => setConfigured(true)}
            />
            <Placeholder
              size="large"
              iconName="Page"
              iconText="Welcome to your new intranet"
              description="Set up the home experience for your organization."
              buttonLabel="Get started"
              onConfigure={() => setConfigured(true)}
            />
          </Stack>
        </ShowcaseSection>

        {/* ─── Read mode ─── */}
        <ShowcaseSection
          title="Read mode (hidden button)"
          description="Use hideButton (or just omit onConfigure/buttonLabel) to present a pure informational placeholder without any action."
          code={readModeCode}
        >
          <Placeholder
            iconName="Settings"
            iconText="This web part needs attention"
            description="Open the tool pane in edit mode to configure it."
            hideButton
          />
        </ShowcaseSection>

        <Link href="/" style={{ alignSelf: "flex-start" }}>
          ← Back to home
        </Link>
      </div>
    </Stack>
  );
};
