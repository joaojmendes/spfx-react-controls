/*     Marquee Showcase — Code Samples     */

export const marqueeBasicCode = `import { Marquee } from '@spteck/spfx-react-controls';

<Marquee>
  <span>SPFx React Controls</span>
  <span>·</span>
  <span>Fluent UI 9</span>
  <span>·</span>
  <span>Built for SPFx & React</span>
</Marquee>`;

export const marqueeReverseCode = `import { Marquee } from '@spteck/spfx-react-controls';

<Marquee reverse>
  <span>Scrolling in reverse direction</span>
  <span>·</span>
  <span>Set reverse={true}</span>
</Marquee>`;

export const marqueePauseOnHoverCode = `import { Marquee } from '@spteck/spfx-react-controls';

<Marquee pauseOnHover>
  <span>Hover over me to pause</span>
  <span>·</span>
  <span>pauseOnHover={true}</span>
</Marquee>`;

export const marqueeVerticalCode = `import { Marquee } from '@spteck/spfx-react-controls';

<div style={{ height: 120 }}>
  <Marquee orientation="vertical" duration={20000}>
    <div>Item 1</div>
    <div>Item 2</div>
    <div>Item 3</div>
    <div>Item 4</div>
    <div>Item 5</div>
  </Marquee>
</div>`;

export const marqueeNoFadeCode = `import { Marquee } from '@spteck/spfx-react-controls';

<Marquee fadeEdges={false} duration={30000}>
  <span>No fade edges</span>
  <span>·</span>
  <span>Sharp scroll boundaries</span>
</Marquee>`;

export const marqueeCustomCode = `import { Marquee } from '@spteck/spfx-react-controls';

<Marquee
  duration={60000}
  gap="spacingHorizontalXL"
  repeat={6}
  fadeEdgeSize="10%"
>
  <img src="logo1.png" height={40} />
  <img src="logo2.png" height={40} />
  <img src="logo3.png" height={40} />
</Marquee>`;

export const marqueeNewsLaneCode = `import { Marquee, Card } from '@spteck/spfx-react-controls';
import { Caption1 } from '@fluentui/react-components';

const newsItems = [
  { image: 'https://picsum.photos/seed/news1/48/48', title: 'Fluent UI 9 Released', description: 'The latest design system.' },
  { image: 'https://picsum.photos/seed/news2/48/48', title: 'React 19 is Here', description: 'Server components out of beta.' },
  { image: 'https://picsum.photos/seed/news3/48/48', title: 'SPFx 1.23.2', description: 'Latest supported SPFx compatibility.' },
];

<Marquee pauseOnHover duration={30000} gap="spacingHorizontalL">
  {newsItems.map((item) => (
    <Card
      key={item.title}
      cardHeaderImage={<img src={item.image} alt={item.title} style={{ width: 48, height: 48 }} />}
      cardHeader={item.title}
      cardHeaderDescription={<Caption1>{item.description}</Caption1>}
      style={{ width: 280, flexShrink: 0 }}
    />
  ))}
</Marquee>`;

export const marqueeIconsLaneCode = `import { Marquee } from '@spteck/spfx-react-controls';
import { Globe24Regular, Rocket24Regular, Star24Regular, Heart24Regular } from '@fluentui/react-icons';
import { tokens } from '@fluentui/react-components';

const pillStyle = {
  display: 'inline-flex', alignItems: 'center', gap: 6,
  padding: '8px 18px', borderRadius: 999,
  backgroundColor: tokens.colorNeutralBackground1,
  boxShadow: tokens.shadow4,
};

<Marquee duration={25000} pauseOnHover>
  <span style={pillStyle}><Globe24Regular /> Global Scale</span>
  <span style={pillStyle}><Rocket24Regular /> Fast Launch</span>
  <span style={pillStyle}><Star24Regular /> Top Rated</span>
  <span style={pillStyle}><Heart24Regular /> Community</span>
</Marquee>`;
