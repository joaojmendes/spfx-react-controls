import React, { useState } from "react";
import { Badge, Button, Link } from "@fluentui/react-components";
import { News24Regular } from "@fluentui/react-icons";
import { PageHeader } from "../../components/PageHeader";
import { ShowcaseSection } from "../../components/ShowcaseSection";
import { Placeholder, StackV2 } from "@spteck/spfx-react-controls";
import { placeholderProps } from "../../data/componentProps";

const pnpStyleCode = `<Placeholder
  iconName="Edit"
  iconText="Configure your web part"
  description="Open the settings to choose what this web part displays."
  buttonLabel="Configure"
  onConfigure={openPropertyPane}
/>`;

const centeredCode = `<Placeholder
  variant="centered"
  iconName="Page"
  iconText="Connect a document library"
  description="Choose the library you want to display on this page."
  badge={<Badge appearance="tint" color="subtle">Not configured</Badge>}
  onConfigure={openLibraryPicker}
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
  description="Pick a site to show its latest news here."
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
  const [configured, setConfigured] = useState(false);

  return (
    <StackV2 gap="l">
      <PageHeader
        title="Placeholder"
        description="A Fluent 2 empty state for web parts that need setup. Use the classic, centered, or compact layout with PnP-compatible props."
      />

      <StackV2 gap="xl">
        {/* ─── PnP-style ─── */}
        <ShowcaseSection
          title="Classic (PnP-compatible)"
          description="Select Configure to complete setup in this demo."
          properties={placeholderProps}
          code={pnpStyleCode}
        >
          {configured ? (
            <Placeholder
              iconName="CheckMark"
              iconText="Web part configured"
              footer={
                <Button appearance="secondary" onClick={() => setConfigured(false)}>
                  Reset demo
                </Button>
              }
            />
          ) : (
            <Placeholder
              iconName="Edit"
              iconText="Configure your web part"
              description="Open the settings to choose what this web part displays."
              buttonLabel="Configure"
              onConfigure={() => setConfigured(true)}
            />
          )}
        </ShowcaseSection>

        {/* ─── Centered + badge ─── */}
        <ShowcaseSection
          title="Centered with badge"
          description="A centered layout with an optional status badge."
          code={centeredCode}
        >
          <Placeholder
            variant="centered"
            iconName="Page"
            iconText="Connect a document library"
            description="Choose the library you want to display on this page."
            badge={
              <Badge appearance="tint" color="subtle">
                Not configured
              </Badge>
            }
            onConfigure={() => setConfigured(true)}
          />
        </ShowcaseSection>

        {/* ─── Compact ─── */}
        <ShowcaseSection
          title="Compact"
          description="A denser layout for side rails and tool panes. The action wraps when space is limited."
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
          title="Custom icon and footer"
          description="Use the footer slot for a secondary action."
          code={modernCode}
        >
          <Placeholder
            icon={<News24Regular />}
            iconText="Connect your news source"
            description="Pick a site to show its latest news here."
            buttonLabel="Choose a site"
            footer={
              <Button appearance="subtle">
                Learn more
              </Button>
            }
            onConfigure={() => setConfigured(true)}
          />
        </ShowcaseSection>

        {/* ─── Sizes ─── */}
        <ShowcaseSection
          title="Sizes"
          description="Small, medium, and large presets adjust the padding, icon, and spacing."
          code={sizesCode}
        >
          <StackV2 gap="l">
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
          </StackV2>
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
      </StackV2>
    </StackV2>
  );
};
