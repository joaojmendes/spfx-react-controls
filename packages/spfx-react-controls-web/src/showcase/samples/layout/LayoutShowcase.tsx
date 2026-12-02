import React, { useEffect, useRef, useState } from "react";
import {
  tokens,
  Card,
  CardHeader,
  CardPreview,
  Avatar,
  Badge,
  Body1,
  Body1Strong,
  Caption1,
  Caption1Strong,
  Subtitle2,
  Image,
  PresenceBadge,
} from "@fluentui/react-components";
import {
  PersonRegular,
  MailRegular,
  CalendarRegular,
  LocationRegular,
  BriefcaseRegular,
  StarRegular,
} from "@fluentui/react-icons";
import { PageHeader } from "../../components/PageHeader";
import { ShowcaseSection } from "../../components/ShowcaseSection";
import {
  layoutProps,
  stackV2Props,
  gridProps,
  centerProps,
  containerProps,
  aspectRatioProps,
  spaceProps,
  carouselProps,
  dashboardProps,
  splitPaneProps,
} from "../../data/componentProps";
import {
  Grid,
  Center,
  Container,
  AspectRatio,
  Space,
  Stack,
  Carousel,
  Dashboard,
  Layout,
  LayoutItem,
  TypographyControl,
  SplitPane,
} from "@spteck/spfx-react-controls";
import {
  people,
  extendedPeople,
  useRealisticDashboardCards,
} from "../../data/layoutShowcaseData";
import { DASHBOARD_SHOWCASE_DIMENSIONS } from "../../data/dashboardShowcaseData";
import {
  layoutHolyGrailCode,
  layoutDashboardGridCode,
  stackV2HorizontalCode,
  stackV2VerticalCode,
  stackV2JustifyCode,
  gridCode,
  gridInfiniteScrollCode,
  centerCode,
  containerCode,
  aspectRatioCode,
  spaceCode,
  carouselCode,
  dashboardCode,
} from "../../data/layoutShowcaseCodeSamples";
import {
  splitPaneHorizontalCode,
  splitPaneVerticalCode,
  splitPaneNestedCode,
  splitPaneConstraintsCode,
  splitPaneFixedCode,
} from "../../data/splitPaneShowcaseCodeSamples";
import { useWebTheme } from "../../../providers/WebThemeContext";

const PersonaCard: React.FC<{
  name: string;
  role: string;
  status: "available" | "busy" | "away" | "offline";
  img: string;
}> = ({ name, role, status, img }) => (
  <Card style={{ minWidth: 200, minHeight: 80 , display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <CardHeader
      image={
        <Avatar name={name} image={{ src: img }} badge={{ status }} size={40} />
      }
      header={<Subtitle2>{name}</Subtitle2>}
      description={<Caption1>{role}</Caption1>}
    />
  </Card>
);

const InfoCard: React.FC<{
  icon: React.ReactElement;
  label: string;
  value: string;
  color: string;
}> = ({ icon, label, value, color }) => (
  <Card style={{ minWidth: 140 }}>
    <CardHeader
      image={
        <Avatar
          icon={icon}
          color="brand"
          shape="square"
          size={36}
          style={{ backgroundColor: color }}
          aria-hidden="true"
        />
      }
      header={<Body1Strong>{value}</Body1Strong>}
      description={<Caption1>{label}</Caption1>}
    />
  </Card>
);

export const LayoutShowcase: React.FC = () => {
  const { theme } = useWebTheme();
  const dashboardRef = useRef<HTMLDivElement>(null);
  const [dashboardWidth, setDashboardWidth] = useState(980);
  const realisticDashboardCards = useRealisticDashboardCards();

  useEffect(() => {
    if (!dashboardRef.current) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setDashboardWidth(entry.contentRect.width);
    });
    observer.observe(dashboardRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Layout"
        description="Primitives for building responsive layouts — Layout, LayoutItem, Stack, Grid, Center, Container, AspectRatio, Space, Carousel, Dashboard, and SplitPane."
      />

      {/* Layout — Holy Grail (header / sidebar / content / footer) */}
      <ShowcaseSection
        title="Layout — Holy Grail"
        description="CSS Grid layout with named areas. The classic header / sidebar / content / footer pattern using Layout and LayoutItem."
        properties={layoutProps}
        code={layoutHolyGrailCode}
      >
        <Layout
          layoutConfig={{
            areas: [
              '"header  header  header"',
              '"sidebar content content"',
              '"footer  footer  footer"',
            ],
            columns: "200px 1fr 1fr",
            rows: "auto 1fr auto",
          }}
        >
          <LayoutItem area="header">
            <Card
              style={{
                borderRadius: 0,
                background: tokens.colorBrandBackground,
              }}
            >
              <CardHeader
                header={
                  <Body1Strong
                    style={{ color: tokens.colorNeutralForegroundOnBrand }}
                  >
                    Header
                  </Body1Strong>
                }
                description={
                  <Caption1
                    style={{ color: tokens.colorNeutralForegroundOnBrand }}
                  >
                    Navigation bar area
                  </Caption1>
                }
              />
            </Card>
          </LayoutItem>
          <LayoutItem area="sidebar">
            <div
              style={{
                background: tokens.colorNeutralBackground3,
                padding: 16,
                minHeight: 200,
                borderRight: `1px solid ${tokens.colorNeutralStroke2}`,
              }}
            >
              <Stack direction="vertical" gap="s">
                <Body1Strong>Sidebar</Body1Strong>
                <Caption1>Dashboard</Caption1>
                <Caption1>Reports</Caption1>
                <Caption1>Settings</Caption1>
              </Stack>
            </div>
          </LayoutItem>
          <LayoutItem area="content">
            <div style={{ padding: 16, minHeight: 200 }}>
              <Stack direction="vertical" gap="s">
                <Subtitle2>Main Content</Subtitle2>
                <Body1>
                  This area uses CSS Grid named areas to define the layout
                  structure. Each LayoutItem maps to a grid area.
                </Body1>
              </Stack>
            </div>
          </LayoutItem>
          <LayoutItem area="footer">
            <Card
              style={{
                borderRadius: 0,
                background: tokens.colorNeutralBackground3,
              }}
            >
              <CardHeader
                header={<Caption1Strong>Footer</Caption1Strong>}
                description={<Caption1>© 2026 Contoso Ltd.</Caption1>}
              />
            </Card>
          </LayoutItem>
        </Layout>
      </ShowcaseSection>

      {/* Layout — Dashboard Grid */}
      <ShowcaseSection
        title="Layout — Dashboard Grid"
        description="A 3-column dashboard layout using named grid areas."
        properties={layoutProps}
        code={layoutDashboardGridCode}
      >
        <Layout
          layoutConfig={{
            areas: ['"kpi1 kpi2 kpi3"', '"chart chart table"'],
            columns: "1fr 1fr 1fr",
            rows: "auto 1fr",
          }}
        >
          <LayoutItem area="kpi1">
            <InfoCard
              icon={<PersonRegular />}
              label="Users"
              value="1,248"
              color={tokens.colorPaletteBlueBorderActive}
            />
          </LayoutItem>
          <LayoutItem area="kpi2">
            <InfoCard
              icon={<MailRegular />}
              label="Messages"
              value="3,421"
              color={tokens.colorPalettePurpleBorderActive}
            />
          </LayoutItem>
          <LayoutItem area="kpi3">
            <InfoCard
              icon={<CalendarRegular />}
              label="Events"
              value="87"
              color={tokens.colorPaletteGreenBorderActive}
            />
          </LayoutItem>
          <LayoutItem area="chart">
            <Card style={{ minHeight: 160 }}>
              <CardHeader
                header={<Body1Strong>Chart Area</Body1Strong>}
                description={<Caption1>Spans two columns</Caption1>}
              />
              <div
                style={{
                  padding: 16,
                  display: "flex",
                  alignItems: "flex-end",
                  gap: 8,
                  height: 100,
                }}
              >
                {[60, 85, 45, 70, 90, 55, 75, 80, 65, 95].map((h, i) => (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: `${h}%`,
                      backgroundColor: tokens.colorBrandBackground,
                      borderRadius: 4,
                      minWidth: 12,
                    }}
                  />
                ))}
              </div>
            </Card>
          </LayoutItem>
          <LayoutItem area="table">
            <Card style={{ minHeight: 160 }}>
              <CardHeader
                header={<Body1Strong>Table Area</Body1Strong>}
                description={<Caption1>Single column</Caption1>}
              />
              <Stack direction="vertical" gap="xs" padding="s">
                {["Alice", "Bob", "Charlie", "Diana"].map((name) => (
                  <Stack
                    key={name}
                    direction="horizontal"
                    gap="s"
                    alignItems="center"
                    style={{
                      padding: "4px 0",
                      borderBottom: `1px solid ${tokens.colorNeutralStroke3}`,
                    }}
                  >
                    <Avatar name={name} size={24} />
                    <Caption1>{name}</Caption1>
                  </Stack>
                ))}
              </Stack>
            </Card>
          </LayoutItem>
        </Layout>
      </ShowcaseSection>

      {/* Stack — Horizontal */}
      <ShowcaseSection
        title="Stack — Horizontal"
        description="Modern flexbox stack with token-based spacing in horizontal direction."
        properties={stackV2Props}
        code={stackV2HorizontalCode}
      >
        <Stack
          direction="horizontal"
          gap="m"
          alignItems="center"
          background={tokens.colorNeutralBackground3}
          padding="m"
        >
          {people.slice(0, 3).map((p) => (
            <PersonaCard key={p.name} {...p} />
          ))}
        </Stack>
      </ShowcaseSection>

      {/* Stack — Vertical */}
      <ShowcaseSection
        title="Stack — Vertical"
        description="Default vertical stack with row gap — great for contact lists."
        properties={stackV2Props}
        code={stackV2VerticalCode}
      >
        <Stack direction="vertical" gap="s" background={tokens.colorNeutralBackground3} padding="m">
          {people.slice(0, 3).map((p) => (
            <Card key={p.name} style={{ maxWidth: 360 }}>
              <CardHeader
                image={
                  <Avatar
                    name={p.name}
                    image={{ src: p.img }}
                    badge={{ status: p.status }}
                  />
                }
                header={<Body1Strong>{p.name}</Body1Strong>}
                description={
                  <Stack direction="horizontal" gap="xs" alignItems="center">
                    <PresenceBadge status={p.status} size="tiny" />
                    <Caption1>{p.role}</Caption1>
                  </Stack>
                }
              />
            </Card>
          ))}
        </Stack>
      </ShowcaseSection>

      {/* Stack — Justify & Align */}
      <ShowcaseSection
        title="Stack — Justify & Align"
        description="Horizontal stack with space-between — ideal for dashboard stat cards."
        properties={stackV2Props}
        code={stackV2JustifyCode}
      >
        <Stack
          direction="horizontal"
          gap="l"
          justifyContent="space-between"
          alignItems="stretch"
          background={tokens.colorNeutralBackground3} padding="m"
        >
          <InfoCard
            icon={<PersonRegular />}
            label="Team Members"
            value="128"
            color={tokens.colorPaletteBlueBorderActive}
          />
          <InfoCard
            icon={<MailRegular />}
            label="Messages"
            value="1,024"
            color={tokens.colorPalettePurpleBorderActive}
          />
          <InfoCard
            icon={<CalendarRegular />}
            label="Events"
            value="42"
            color={tokens.colorPaletteGreenBorderActive}
          />
          <InfoCard
            icon={<BriefcaseRegular />}
            label="Projects"
            value="16"
            color={tokens.colorPaletteMarigoldBorderActive}
          />
        </Stack>
      </ShowcaseSection>

      {/* Grid */}
      <ShowcaseSection
        title="Grid"
        description="CSS Grid layout with responsive auto-fit columns — showing persona cards."
        properties={gridProps}
        code={gridCode}
      >
        <Grid
          cols={3}
          minItemWidth={200}
          horizontalSpacing="m"
          verticalSpacing="m"
          padding="m"
          background={tokens.colorNeutralBackground3}
        >
          {people.map((p) => (
            <PersonaCard key={p.name} {...p} />
          ))}
        </Grid>
      </ShowcaseSection>

      {/* Grid — Infinite Scroll */}
      <ShowcaseSection
        title="Grid — Infinite Scroll"
        description="Grid with enableInfiniteScroll and onScroll — fires the callback when the user scrolls past 95% of the content. Includes a thin styled scrollbar with 10px padding from the data."
        properties={gridProps}
        code={gridInfiniteScrollCode}
      >
        <Grid
          cols={3}
          minItemWidth={200}
          horizontalSpacing="m"
          verticalSpacing="m"
          padding="m"
          height={350}
          enableInfiniteScroll
          onScroll={() => undefined}
          background={tokens.colorNeutralBackground3}
        >
          {extendedPeople.map((p) => (
            <PersonaCard key={p.name} {...p} />
          ))}
        </Grid>
      </ShowcaseSection>

      {/* Center */}
      <ShowcaseSection
        title="Center"
        description="Centers its children horizontally and vertically."
        properties={centerProps}
        code={centerCode}
      >
        <Center
          height="180px"
          background={tokens.colorNeutralBackground3}
          styles={{ borderRadius: 8, padding: "16px" }}
        >
          <Card>
            <CardHeader
              image={
                <Avatar
                  name="Adele Vance"
                  image={{ src: "https://i.pravatar.cc/150?u=adele" }}
                  badge={{ status: "available" }}
                  size={48}
                />
              }
              header={<Subtitle2>Adele Vance</Subtitle2>}
              description={
                <Stack direction="horizontal" gap="xs" alignItems="center">
                  <Badge appearance="filled" color="success" size="tiny" />
                  <Caption1>Product Manager — Available</Caption1>
                </Stack>
              }
            />
          </Card>
        </Center>
      </ShowcaseSection>

      {/* Container */}
      <ShowcaseSection
        title="Container"
        description="Responsive flex container with auto-centering."
        properties={containerProps}
        code={containerCode}
      >
        <Container
          centerContent
          style={{
            minHeight: 120,
            backgroundColor: tokens.colorNeutralBackground3,
            borderRadius: 8,
            padding: "16px",
          }}
        >
          <Card>
            <CardHeader
              image={
                <Avatar
                  icon={<LocationRegular />}
                  color="brand"
                  shape="square"
                  aria-hidden="true"
                />
              }
              header={<Body1Strong>Centered Container</Body1Strong>}
              description={
                <Caption1>
                  This card is auto-centered inside a responsive Container
                </Caption1>
              }
            />
          </Card>
        </Container>
      </ShowcaseSection>

      {/* AspectRatio */}
      <ShowcaseSection
        title="AspectRatio"
        description="Maintains a fixed aspect ratio for its children."
        properties={aspectRatioProps}
        code={aspectRatioCode}
      >
        <AspectRatio ratio={16 / 9} maxWidth="400px">
          <Card>
            <CardPreview>
              <Image
                src="https://picsum.photos/seed/aspect/800/450"
                alt="16:9 preview"
                fit="cover"
                style={{ width: "100%", height: "100%", borderRadius: 8 }}
              />
            </CardPreview>
          </Card>
        </AspectRatio>
      </ShowcaseSection>

      {/* Space */}
      <ShowcaseSection
        title="Space"
        description="Adds spacing between sibling elements."
        properties={spaceProps}
        code={spaceCode}
      >
        <Stack direction="vertical"  background={tokens.colorNeutralBackground3} padding="m">
          <Card style={{ maxWidth: 360 }}>
            <CardHeader
              image={
                <Avatar icon={<StarRegular />} color="brand" shape="square" aria-label="Featured" />
              }
              header={<Body1Strong>Above</Body1Strong>}
              description={<Caption1>First card before the spacer</Caption1>}
            />
          </Card>
          <Space verticalSpacing="l" />
          <Card style={{ maxWidth: 360 }}>
            <CardHeader
              image={
                <Avatar icon={<StarRegular />} color="brand" shape="square" aria-label="Featured" />
              }
              header={<Body1Strong>Below</Body1Strong>}
              description={<Caption1>Second card after 'l' spacing</Caption1>}
            />
          </Card>
        </Stack>
      </ShowcaseSection>

      {/* Carousel */}
      <ShowcaseSection
        title="Carousel"
        description="Scrollable carousel with image slides — supports any JSX elements."
        properties={carouselProps}
        code={carouselCode}
      >
        <Stack direction="vertical" gap="m" background={tokens.colorNeutralBackground3} padding="m">
        <Carousel
          items={Array.from({ length: 10 }, (_, i) => (
            <Card
              key={i}
              size="medium"
              style={{ overflow: "hidden",   }}
            >
              <CardPreview>
                <Image
                  src={`https://picsum.photos/seed/carousel${i + 1}/800/450`}
                  alt={`Slide ${i + 1}`}
                  fit="cover"
                  style={{ width: "100%", height: "180px" }}
                  
                
                />
              </CardPreview>
              <CardHeader
                header={<Caption1Strong>{`Photo ${i + 1}`}</Caption1Strong>}
                description={<Caption1>Gallery collection</Caption1>}
              />
            </Card>
          ))}
          title="Image Gallery"
        />
        </Stack>
      </ShowcaseSection>

      <ShowcaseSection
        title="Dashboard"
        description="SPFx dashboard with realistic product operations cards, drag-and-drop reordering, card spans, optional zoom picker, and persistent layout callbacks."
        properties={dashboardProps}
        code={dashboardCode}
      >
        <Stack
          ref={dashboardRef}
          width="100%"
          padding="m"
          background={tokens.colorNeutralBackground2}
          style={{
            boxSizing: "border-box",
            borderRadius: tokens.borderRadiusLarge,
            minHeight:
              DASHBOARD_SHOWCASE_DIMENSIONS.rowHeight * 2 +
              DASHBOARD_SHOWCASE_DIMENSIONS.gridGap,
          }}
        >
          <Dashboard
            cards={realisticDashboardCards}
            containerWidth={dashboardWidth}
            containerHeight="auto"
            theme={theme}
            minColumnWidth={DASHBOARD_SHOWCASE_DIMENSIONS.minColumnWidth}
            rowHeight={DASHBOARD_SHOWCASE_DIMENSIONS.rowHeight}
            gridGap={DASHBOARD_SHOWCASE_DIMENSIONS.gridGap}
            maxSpanRows={DASHBOARD_SHOWCASE_DIMENSIONS.maxSpanRows}
            enableDragAndDrop
            enableCache={false}
            onCardsReorder={() => undefined}
            onCardResize={() => undefined}
          />
        </Stack>
      </ShowcaseSection>

      {/*   SplitPane — Horizontal   */}
      <ShowcaseSection
        title="SplitPane — Horizontal"
        description="Resizable split-pane layout with a draggable divider. Supports mouse, touch, and keyboard (arrow keys) resizing."
        properties={splitPaneProps}
        code={splitPaneHorizontalCode}
      >
        <div style={{ height: 280, border: `1px solid ${tokens.colorNeutralStroke2}`, borderRadius: 8, overflow: 'hidden' }}>
          <SplitPane
            direction="horizontal"
            defaultSize="40%"
            minSize={150}
            primaryContent={
              <Stack direction="vertical" gap="s" padding="m" style={{ background: tokens.colorNeutralBackground3, height: '100%' }}>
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
          />
        </div>
      </ShowcaseSection>

      {/*   SplitPane — Vertical   */}
      <ShowcaseSection
        title="SplitPane — Vertical"
        description="Vertical (top/bottom) split with a horizontal drag handle."
        code={splitPaneVerticalCode}
      >
        <div style={{ height: 320, border: `1px solid ${tokens.colorNeutralStroke2}`, borderRadius: 8, overflow: 'hidden' }}>
          <SplitPane
            direction="vertical"
            defaultSize="30%"
            minSize={80}
            primaryContent={
              <Stack direction="vertical" gap="s" padding="m" style={{ background: tokens.colorNeutralBackground3, height: '100%' }}>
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
          />
        </div>
      </ShowcaseSection>

      {/*   SplitPane — Nested   */}
      <ShowcaseSection
        title="SplitPane — Nested (IDE-style)"
        description="Nest SplitPane components for complex layouts like an IDE with a sidebar, main content area, and bottom panel."
        code={splitPaneNestedCode}
      >
        <div style={{ height: 360, border: `1px solid ${tokens.colorNeutralStroke2}`, borderRadius: 8, overflow: 'hidden' }}>
          <SplitPane
            direction="horizontal"
            defaultSize={220}
            minSize={150}
            primaryContent={
              <Stack direction="vertical" gap="s" padding="m" style={{ background: tokens.colorNeutralBackground3, height: '100%' }}>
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
                  <Stack direction="vertical" gap="s" padding="m" style={{ background: tokens.colorNeutralBackground3, height: '100%' }}>
                    <TypographyControl fontWeight="semibold" fontSize="s">Terminal</TypographyControl>
                    <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
                      Bottom panel — like an integrated terminal.
                    </TypographyControl>
                  </Stack>
                }
              />
            }
          />
        </div>
      </ShowcaseSection>

      {/*   SplitPane — Constraints   */}
      <ShowcaseSection
        title="SplitPane — Min/Max Constraints"
        description="Set minSize, maxSize, and minSecondarySize to constrain the resize range. Shift + Arrow keys resize by 50px."
        code={splitPaneConstraintsCode}
      >
        <div style={{ height: 220, border: `1px solid ${tokens.colorNeutralStroke2}`, borderRadius: 8, overflow: 'hidden' }}>
          <SplitPane
            direction="horizontal"
            defaultSize="50%"
            minSize={200}
            maxSize={600}
            minSecondarySize={200}
            resizerSize={8}
            onResize={() => undefined}
            onResizeEnd={() => undefined}
            primaryContent={
              <Stack direction="vertical" gap="s" padding="m" style={{ background: tokens.colorNeutralBackground3, height: '100%' }}>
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
          />
        </div>
      </ShowcaseSection>

      {/*   SplitPane — Non-resizable   */}
      <ShowcaseSection
        title="SplitPane — Fixed (Non-resizable)"
        description="Set resizable={false} to disable the drag handle entirely."
        code={splitPaneFixedCode}
      >
        <div style={{ height: 180, border: `1px solid ${tokens.colorNeutralStroke2}`, borderRadius: 8, overflow: 'hidden' }}>
          <SplitPane
            direction="horizontal"
            defaultSize="50%"
            resizable={false}
            primaryContent={
              <Stack direction="vertical" gap="s" padding="m" style={{ background: tokens.colorNeutralBackground3, height: '100%' }}>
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
          />
        </div>
      </ShowcaseSection>

    </Stack>
  );
};
