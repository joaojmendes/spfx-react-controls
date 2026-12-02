import React from 'react';
import { tokens, Body1, Caption1 } from '@fluentui/react-components';
import {
  Globe24Regular,
  Megaphone24Regular,
  Rocket24Regular,
  Star24Regular,
  Heart24Regular,
  Flash24Regular,
  Shield24Regular,
  Trophy24Regular,
} from '@fluentui/react-icons';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { Stack, Marquee, Card } from '@spteck/spfx-react-controls';
import { marqueeProps } from '../../data/componentProps';
import {
  marqueeBasicCode,
  marqueeReverseCode,
  marqueePauseOnHoverCode,
  marqueeVerticalCode,
  marqueeNoFadeCode,
  marqueeCustomCode,
  marqueeNewsLaneCode,
  marqueeIconsLaneCode,
} from '../../data/marqueeShowcaseCodeSamples';

const chip = (text: string): React.CSSProperties => ({
  padding: '6px 16px',
  borderRadius: tokens.borderRadiusMedium,
  backgroundColor: tokens.colorBrandBackground2,
  color: tokens.colorBrandForeground2,
  fontWeight: 600,
  fontSize: tokens.fontSizeBase200,
  whiteSpace: 'nowrap',
});

const iconPill: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: tokens.spacingHorizontalS,
  padding: '8px 18px',
  borderRadius: tokens.borderRadiusCircular,
  backgroundColor: tokens.colorNeutralBackground2,
  boxShadow: tokens.shadow4,
  whiteSpace: 'nowrap',
  fontSize: tokens.fontSizeBase300,
  fontWeight: 600,
};

const NEWS_ITEMS = [
  {
    image: 'https://picsum.photos/seed/news1/48/48',
    title: 'Fluent UI 9 Released',
    description: 'The latest design system for modern web apps.',
  },
  {
    image: 'https://picsum.photos/seed/news2/48/48',
    title: 'React 19 is Here',
    description: 'Server components and actions out of beta.',
  },
  {
    image: 'https://picsum.photos/seed/news3/48/48',
    title: 'SPFx 1.23.2',
    description: 'Latest supported SPFx compatibility.',
  },
  {
    image: 'https://picsum.photos/seed/news4/48/48',
    title: 'TypeScript 5.6',
    description: 'Iterator helpers and isolated declarations.',
  },
  {
    image: 'https://picsum.photos/seed/news5/48/48',
    title: 'Copilot for Devs',
    description: 'AI-powered coding assistant improvements.',
  },
];

export const MarqueeShowcase: React.FC = () => {
  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Marquee"
        description="Infinitely scrolling content strip with configurable direction, speed, pause-on-hover, and fade edges."
      />

      {/* Basic */}
      <ShowcaseSection
        title="Basic"
        description="Horizontal auto-scrolling with gradient fade on both edges."
        properties={marqueeProps}
        code={marqueeBasicCode}
      >
        <Marquee duration={20000}>
          <span style={chip('SPFx React Controls')}>SPFx React Controls</span>
          <span style={chip('Fluent UI 9')}>Fluent UI 9</span>
          <span style={chip('Built for SPFx & React')}>Built for SPFx & React</span>
          <span style={chip('TypeScript')}>TypeScript</span>
          <span style={chip('Accessible')}>Accessible</span>
        </Marquee>
      </ShowcaseSection>

      {/* Reverse */}
      <ShowcaseSection
        title="Reverse Direction"
        description="Set reverse to scroll in the opposite direction."
        code={marqueeReverseCode}
      >
        <Marquee reverse duration={20000}>
          <span style={chip('Reverse')}>Reverse</span>
          <span style={chip('Direction')}>Direction</span>
          <span style={chip('Scrolling')}>Scrolling</span>
        </Marquee>
      </ShowcaseSection>

      {/* Pause on Hover */}
      <ShowcaseSection
        title="Pause on Hover"
        description="Hover over the marquee to pause the animation."
        code={marqueePauseOnHoverCode}
      >
        <Marquee pauseOnHover duration={20000}>
          <span style={chip('Hover to pause')}>Hover to pause</span>
          <span style={chip('Interactive')}>Interactive</span>
          <span style={chip('UX friendly')}>UX friendly</span>
        </Marquee>
      </ShowcaseSection>

      {/* Vertical */}
      <ShowcaseSection
        title="Vertical Orientation"
        description="Scroll content vertically by setting orientation to 'vertical'."
        code={marqueeVerticalCode}
      >
        <div style={{ height: 120, maxWidth: 300 }}>
          <Marquee orientation="vertical" duration={15000}>
            <div style={chip('Announcement 1')}>Announcement 1</div>
            <div style={chip('Announcement 2')}>Announcement 2</div>
            <div style={chip('Announcement 3')}>Announcement 3</div>
            <div style={chip('Announcement 4')}>Announcement 4</div>
            <div style={chip('Announcement 5')}>Announcement 5</div>
          </Marquee>
        </div>
      </ShowcaseSection>

      {/* No Fade */}
      <ShowcaseSection
        title="No Fade Edges"
        description="Disable the gradient fade for sharp scroll boundaries."
        code={marqueeNoFadeCode}
      >
        <Marquee fadeEdges={false} duration={20000}>
          <span style={chip('No fade')}>No fade</span>
          <span style={chip('Sharp edges')}>Sharp edges</span>
          <span style={chip('Clean look')}>Clean look</span>
        </Marquee>
      </ShowcaseSection>

      {/* Custom */}
      <ShowcaseSection
        title="Custom Configuration"
        description="Control speed, gap, repeat count, and fade size for advanced use cases."
        code={marqueeCustomCode}
      >
        <Marquee duration={40000} gap="spacingHorizontalXL" repeat={6} fadeEdgeSize="10%">
          <span style={chip('Custom gap')}>Custom gap</span>
          <span style={chip('6× repeat')}>6× repeat</span>
          <span style={chip('10% fade')}>10% fade</span>
          <span style={chip('40s duration')}>40s duration</span>
        </Marquee>
      </ShowcaseSection>

      {/* News Lane */}
      <ShowcaseSection
        title="News Lane"
        description="Scrolling news cards with image, title, and description using the Card component with CardHeader."
        code={marqueeNewsLaneCode}
      >
        <Marquee pauseOnHover duration={30000} gap="spacingHorizontalL">
          {NEWS_ITEMS.map((item) => (
            <Card
              key={item.title}
              cardHeaderImage={
                <img
                  src={item.image}
                  alt={item.title}
                  style={{ width: 48, height: 48, borderRadius: tokens.borderRadiusMedium, objectFit: 'cover' }}
                />
              }
              cardHeader={item.title}
              cardHeaderDescription={<Caption1>{item.description}</Caption1>}
              style={{ width: 280, flexShrink: 0, backgroundColor: tokens.colorNeutralBackground2 }}
            />
          ))}
        </Marquee>
      </ShowcaseSection>

      {/* Icons Lane */}
      <ShowcaseSection
        title="Icons Lane"
        description="Scrolling icon pills — great for feature highlights and technology badges."
        code={marqueeIconsLaneCode}
      >
        <Marquee duration={25000} pauseOnHover>
          <span style={iconPill}><Globe24Regular primaryFill={tokens.colorBrandForeground1} /> Global Scale</span>
          <span style={iconPill}><Megaphone24Regular primaryFill={tokens.colorPaletteRedForeground1} /> Announcements</span>
          <span style={iconPill}><Rocket24Regular primaryFill={tokens.colorPalettePurpleForeground2} /> Fast Launch</span>
          <span style={iconPill}><Star24Regular primaryFill={tokens.colorPaletteMarigoldForeground1} /> Top Rated</span>
          <span style={iconPill}><Heart24Regular primaryFill={tokens.colorPaletteRedForeground1} /> Community</span>
          <span style={iconPill}><Flash24Regular primaryFill={tokens.colorPaletteDarkOrangeForeground1} /> Performance</span>
          <span style={iconPill}><Shield24Regular primaryFill={tokens.colorPaletteGreenForeground1} /> Secure</span>
          <span style={iconPill}><Trophy24Regular primaryFill={tokens.colorPaletteMarigoldForeground1} /> Award Winning</span>
        </Marquee>
      </ShowcaseSection>
    </Stack>
  );
};
