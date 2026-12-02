/* EventCardCompact Showcase — Code Samples */

export const eventCardCompactBasicCode = `import { EventCardCompact } from '@spteck/spfx-react-controls';

<EventCardCompact
  item={{
    title: 'SharePoint Hackathon 2026',
    category: 'CONFERENCE',
    startDate: new Date('2026-09-15T09:00:00'),
    endDate: new Date('2026-09-16T18:00:00'),
    location: 'Lisbon, Portugal',
    organizer: 'SPTeck',
    imageUrl: 'https://picsum.photos/seed/spconf/90/90',
  }}
  linkUrl="https://example.com/event"
/>`;

export const eventCardCompactNoImageCode = `import { EventCardCompact } from '@spteck/spfx-react-controls';

<EventCardCompact
  item={{
    title: 'Weekly Team Sync',
    category: 'MEETING',
    startDate: new Date('2026-07-14T10:00:00'),
    endDate: new Date('2026-07-14T10:30:00'),
    location: 'Teams',
    isVirtual: true,
  }}
/>`;

export const eventCardCompactVariantsCode = `import { EventCardCompact, Stack } from '@spteck/spfx-react-controls';

const item = {
  title: 'Microsoft Build 2026',
  category: 'KEYNOTE',
  startDate: new Date('2026-05-20T09:00:00'),
  endDate: new Date('2026-05-22T17:00:00'),
  location: 'Seattle, WA',
  imageUrl: 'https://picsum.photos/seed/msbuild/90/90',
};

<Stack direction="vertical" gap="m">
  <EventCardCompact item={item} variant="default" />
  <EventCardCompact item={item} variant="flat" />
  <EventCardCompact item={item} variant="overlay" />
</Stack>`;

export const eventCardCompactImagePositionCode = `import { EventCardCompact, Stack } from '@spteck/spfx-react-controls';

const item = {
  title: 'Company Offsite Day',
  category: 'OFFSITE',
  startDate: new Date('2026-08-22'),
  isAllDay: true,
  location: 'Sintra, Portugal',
  imageUrl: 'https://picsum.photos/seed/offsite/90/90',
};

<Stack direction="vertical" gap="m">
  <EventCardCompact item={item} imagePosition="left" />
  <EventCardCompact item={item} imagePosition="right" />
</Stack>`;

export const eventCardCompactStatusCode = `import { EventCardCompact, Stack } from '@spteck/spfx-react-controls';

const baseItem = {
  title: 'Project Kick-off',
  category: 'MEETING',
  startDate: new Date('2026-06-01T14:00:00'),
  endDate: new Date('2026-06-01T15:00:00'),
  location: 'Room A',
};

<Stack direction="vertical" gap="m">
  <EventCardCompact item={{ ...baseItem, status: 'upcoming' }} />
  <EventCardCompact item={{ ...baseItem, status: 'ongoing' }} />
  <EventCardCompact item={{ ...baseItem, status: 'past' }} />
  <EventCardCompact item={{ ...baseItem, status: 'cancelled' }} />
</Stack>`;

export const eventCardCompactListCode = `import { EventCardCompact, Stack } from '@spteck/spfx-react-controls';

const events = [
  {
    id: '1',
    title: 'SharePoint Hackathon 2026',
    category: 'CONFERENCE',
    startDate: new Date('2026-09-15T09:00:00'),
    location: 'Lisbon, Portugal',
    imageUrl: 'https://picsum.photos/seed/spconf/90/90',
  },
  {
    id: '2',
    title: 'Microsoft Build 2026',
    category: 'KEYNOTE',
    startDate: new Date('2026-05-20T09:00:00'),
    location: 'Seattle, WA',
    imageUrl: 'https://picsum.photos/seed/msbuild/90/90',
  },
  {
    id: '3',
    title: 'Weekly Team Sync',
    category: 'MEETING',
    startDate: new Date('2026-07-14T10:00:00'),
    endDate: new Date('2026-07-14T10:30:00'),
    location: 'Teams',
    isVirtual: true,
  },
];

<Stack direction="vertical" gap="s">
  {events.map(ev => (
    <EventCardCompact key={ev.id} item={ev} />
  ))}
</Stack>`;
