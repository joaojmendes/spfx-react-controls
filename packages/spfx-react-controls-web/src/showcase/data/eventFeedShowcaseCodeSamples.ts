/* EventFeed Showcase — Code Samples */

const sharedItemsSnippet = `const items = [
  {
    id: 'e1',
    title: 'SharePoint Hackathon 2026',
    category: 'CONFERENCE',
    description: 'A two-day hands-on event focused on building modern intranet solutions.',
    startDate: new Date('2026-09-15T09:00:00'),
    endDate: new Date('2026-09-16T18:00:00'),
    location: 'Lisbon, Portugal',
    organizer: 'SPTeck',
    attendees: 248,
    maxAttendees: 500,
    status: 'upcoming',
    imageUrl: 'https://picsum.photos/seed/ev-conf1/900/600',
    linkUrl: 'https://example.com/event/hackathon',
  },
  {
    id: 'e2',
    title: 'Microsoft Build 2026',
    category: 'KEYNOTE',
    description: 'Annual developer conference — explore the latest in AI, Azure, and the Microsoft ecosystem.',
    startDate: new Date('2026-05-20T09:00:00'),
    endDate: new Date('2026-05-22T17:00:00'),
    location: 'Seattle, WA',
    organizer: 'Microsoft',
    attendees: 3200,
    status: 'upcoming',
    imageUrl: 'https://picsum.photos/seed/ev-build/900/600',
    linkUrl: 'https://example.com/event/build',
  },
  // ... more items
];`;

export const eventFeedGridCodeSample = `import { EventFeed } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

// Grid uses up to 6 items in a 3-column responsive CSS grid
<EventFeed layout="grid" items={items.slice(0, 6)} />`;

export const eventFeedListCodeSample = `import { EventFeed } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

// List always renders compact event cards separated by dividers
<EventFeed layout="list" items={items.slice(0, 5)} />`;

export const eventFeedFilmstripCodeSample = `import { EventFeed } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

// Filmstrip: horizontally scrollable strip with scroll-snap support
<EventFeed layout="filmstrip" items={items.slice(0, 8)} />`;

export const eventFeedMarqueeCodeSample = `import { EventFeed } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

// Wrap in a fixed-height container to constrain the scrolling ticker
<div style={{ height: 340, overflow: 'hidden' }}>
  <EventFeed layout="marquee" items={items.slice(0, 8)} />
</div>`;

export const eventFeedMarqueeHorizontalCodeSample = `import { EventFeed } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

<EventFeed layout="marquee" marqueeDirection="horizontal" items={items.slice(0, 8)} />`;

export const eventFeedCarouselCodeSample = `import { EventFeed } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

// Carousel: touch-and-drag Embla slider — 3 cols desktop, 2 tablet, 1 mobile
<EventFeed layout="carousel" items={items.slice(0, 8)} />`;

export const eventFeedFeatureCodeSample = `import { EventFeed } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

// Feature requires 6 items per chunk, alternating rows:
// Row 1: EventBigCard (item 0) + 2 EventCards (items 1–2)
// Row 2: 2 EventCards (items 3–4) + EventBigCard (item 5)
<EventFeed layout="feature" items={items.slice(0, 6)} />`;

export const eventFeedMasonryCodeSample = `import { EventFeed } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

// Masonry: CSS-columns grid where every card renders at its natural height
<EventFeed layout="masonry" items={items} />`;

export const eventFeedScrollable15CodeSample = `import { EventFeed } from '@spteck/spfx-react-controls';

// Generate N items by cycling through a base array
function generateEventFeedItems(baseItems, count) {
  return Array.from({ length: count }, (_, i) => ({
    ...baseItems[i % baseItems.length],
    id: \`gen-\${i + 1}\`,
  }));
}

const items = generateEventFeedItems(baseItems, 15);

// Pass \`height\` to give the feed a fixed height with a styled scrollbar
<EventFeed layout="grid" items={items} height="700px" />`;

export const eventFeedScrollable50CodeSample = `import { EventFeed } from '@spteck/spfx-react-controls';

const items = generateEventFeedItems(baseItems, 50);

// Feature chunks every 6 items into a pair of alternating rows
<EventFeed layout="feature" items={items} height="600px" />`;

export const eventFeedScrollableListCodeSample = `import { EventFeed } from '@spteck/spfx-react-controls';

const items = generateEventFeedItems(baseItems, 20);

// List layout renders compact cards in a dense vertical list
// Pass height to get a fixed-height scrollable container
<EventFeed layout="list" items={items} height="500px" />`;

export const eventFeedScrollable100CodeSample = `import { EventFeed } from '@spteck/spfx-react-controls';

const items = generateEventFeedItems(baseItems, 100);

// Masonry: cards flow top-to-bottom across CSS columns at their natural height
<EventFeed layout="masonry" items={items} height="720px" />`;

export const eventFeedDraggableGridCodeSample = `import React, { useState } from 'react';
import { EventFeed, IEventFeedItem } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

const DraggableGridExample = () => {
  const [orderedItems, setOrderedItems] = useState(items);

  return (
    <EventFeed
      layout="grid"
      items={orderedItems}
      draggable
      onItemsReorder={setOrderedItems}
    />
  );
};`;

export const eventFeedDraggableListCodeSample = `import React, { useState } from 'react';
import { EventFeed, IEventFeedItem } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

const DraggableListExample = () => {
  const [orderedItems, setOrderedItems] = useState(items);

  return (
    <EventFeed
      layout="list"
      items={orderedItems}
      draggable
      onItemsReorder={setOrderedItems}
    />
  );
};`;

export const eventFeedDraggableMasonryCodeSample = `import React, { useState } from 'react';
import { EventFeed, IEventFeedItem } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

const DraggableMasonryExample = () => {
  const [orderedItems, setOrderedItems] = useState(items);

  return (
    <EventFeed
      layout="masonry"
      items={orderedItems}
      draggable
      onItemsReorder={setOrderedItems}
    />
  );
};`;

export const eventFeedDraggableFeatureCodeSample = `import React, { useState } from 'react';
import { EventFeed, IEventFeedItem } from '@spteck/spfx-react-controls';

${sharedItemsSnippet}

const DraggableFeatureExample = () => {
  const [orderedItems, setOrderedItems] = useState(items.slice(0, 6));

  return (
    <EventFeed
      layout="feature"
      items={orderedItems}
      draggable
      onItemsReorder={setOrderedItems}
    />
  );
};`;

export const eventFeedAgendaCodeSample = `import { EventFeed, IEventFeedItem } from '@spteck/spfx-react-controls';

const today = new Date();
const at = (days: number, h: number, m = 0) =>
  new Date(today.getFullYear(), today.getMonth(), today.getDate() + days, h, m);

const items: IEventFeedItem[] = [
  {
    id: 'ag1',
    title: 'Morning Stand-up',
    category: 'DAILY',
    description: 'Quick 15-minute daily sync — blockers, progress, and priorities for the day.',
    startDate: at(0, 9, 0),
    endDate: at(0, 9, 15),
    location: 'Microsoft Teams',
    isVirtual: true,
    status: 'upcoming',
  },
  {
    id: 'ag2',
    title: 'Design System Review',
    category: 'WORKSHOP',
    description: 'Review of updated Fluent UI component specs and alignment on spacing tokens for the v3 design system.',
    startDate: at(0, 14, 0),
    endDate: at(0, 15, 30),
    location: 'Room B, 2nd Floor',
    status: 'upcoming',
    imageUrl: 'https://picsum.photos/seed/ag2/600/400',
  },
  {
    id: 'ag3',
    title: 'Product Roadmap Sync',
    category: 'MEETING',
    description: 'Quarterly roadmap alignment with stakeholders — priorities, trade-offs, and next milestones.',
    startDate: at(1, 10, 0),
    endDate: at(1, 11, 0),
    location: 'Microsoft Teams',
    isVirtual: true,
    status: 'upcoming',
  },
  {
    id: 'ag4',
    title: 'Customer Demo — Contoso Intranet',
    category: 'DEMO',
    description: 'Live demo of the new intranet portal to the Contoso stakeholder team. Covers navigation, search, and the news hub.',
    startDate: at(2, 15, 0),
    endDate: at(2, 16, 0),
    location: 'Conference Room A',
    status: 'upcoming',
    imageUrl: 'https://picsum.photos/seed/ag4/600/400',
  },
  {
    id: 'ag5',
    title: 'Sprint 44 Planning',
    category: 'SCRUM',
    description: 'Capacity planning, backlog grooming, and team commitment for Sprint 44.',
    startDate: at(3, 9, 30),
    endDate: at(3, 11, 0),
    location: 'Microsoft Teams',
    isVirtual: true,
    status: 'upcoming',
  },
  {
    id: 'ag6',
    title: 'Company All-Hands Q3',
    category: 'TOWN HALL',
    description: 'Quarterly company-wide meeting. Leadership will present Q2 results, announce new initiatives, and open the floor for Q&A.',
    startDate: at(7, 14, 0),
    endDate: at(7, 15, 30),
    location: 'Main Auditorium',
    organizer: 'Executive Team',
    attendees: 250,
    status: 'upcoming',
    imageUrl: 'https://picsum.photos/seed/ag6/600/400',
  },
  {
    id: 'ag7',
    title: 'Azure Innovation Summit',
    category: 'CONFERENCE',
    description: 'Two-day summit covering cloud-native architecture, AI-powered apps, and FinOps. Expert panels and live demos across three tracks.',
    startDate: at(14, 8, 0),
    endDate: at(15, 17, 0),
    location: 'Amsterdam, Netherlands',
    organizer: 'Azure Community',
    attendees: 1800,
    maxAttendees: 2000,
    status: 'upcoming',
    imageUrl: 'https://picsum.photos/seed/ag7/600/400',
  },
];

// Agenda groups events by calendar day — items spanning multiple days
// appear under their start date. Pass \`height\` for a scrollable container.
// showDescription and showOrganizer enable the extra rows on each card.
<EventFeed
  layout="agenda"
  items={items}
  height="600px"
  showDescription
  showOrganizer
/>`;



