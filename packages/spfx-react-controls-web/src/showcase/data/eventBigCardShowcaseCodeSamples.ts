/* EventBigCard Showcase — Code Samples */

export const eventBigCardBasicCode = `import { EventBigCard } from '@spteck/spfx-react-controls';

<EventBigCard
  item={{
    title: 'SharePoint Hackathon 2026',
    category: 'CONFERENCE',
    description: 'A two-day hands-on event focused on building modern intranet solutions with SharePoint and Microsoft 365.',
    startDate: new Date('2026-09-15T09:00:00'),
    endDate: new Date('2026-09-16T18:00:00'),
    location: 'Lisbon, Portugal',
    organizer: 'SPTeck',
    attendees: 248,
    maxAttendees: 500,
    imageUrl: 'https://picsum.photos/seed/spconf/600/400',
  }}
  linkUrl="https://example.com/event"
/>`;

export const eventBigCardNoImageCode = `import { EventBigCard } from '@spteck/spfx-react-controls';

<EventBigCard
  item={{
    title: 'Major Platform Update — Town Hall',
    category: 'ANNOUNCEMENT',
    description: 'Leadership will walk through the roadmap for the next two quarters and answer questions from the entire organisation.',
    startDate: new Date('2026-07-10T14:00:00'),
    endDate: new Date('2026-07-10T15:30:00'),
    location: 'Main Auditorium',
    organizer: 'Executive Team',
    attendees: 320,
  }}
/>`;

export const eventBigCardOverlayCode = `import { EventBigCard } from '@spteck/spfx-react-controls';

<EventBigCard
  variant="overlay"
  item={{
    title: 'Microsoft Build 2026',
    category: 'KEYNOTE',
    description: 'Annual developer conference — explore the latest in AI, Azure, and the Microsoft ecosystem.',
    startDate: new Date('2026-05-20T09:00:00'),
    endDate: new Date('2026-05-22T17:00:00'),
    location: 'Seattle, WA',
    organizer: 'Microsoft',
    attendees: 3200,
    imageUrl: 'https://picsum.photos/seed/msbuild/600/400',
  }}
  cardHeight={400}
  linkUrl="https://example.com/build"
/>`;

export const eventBigCardAllDayCode = `import { EventBigCard } from '@spteck/spfx-react-controls';

<EventBigCard
  item={{
    title: 'Company Offsite Day',
    category: 'OFFSITE',
    description: 'Full-day team building event at the countryside retreat. Includes workshops, lunch and a team challenge.',
    startDate: new Date('2026-08-22'),
    isAllDay: true,
    location: 'Sintra, Portugal',
    organizer: 'HR Team',
    attendees: 85,
    maxAttendees: 100,
    imageUrl: 'https://picsum.photos/seed/offsite/600/400',
  }}
/>`;

export const eventBigCardStatusCode = `import { EventBigCard, Stack } from '@spteck/spfx-react-controls';

const baseItem = {
  title: 'Project Kick-off',
  category: 'MEETING',
  description: 'Initial meeting to align scope, timeline, and resources.',
  startDate: new Date('2026-06-01T14:00:00'),
  endDate: new Date('2026-06-01T15:00:00'),
  location: 'Room A',
  imageUrl: 'https://picsum.photos/seed/kickoff/600/400',
};

<Stack direction="vertical" gap="m">
  <EventBigCard item={{ ...baseItem, status: 'upcoming' }} />
  <EventBigCard item={{ ...baseItem, status: 'ongoing' }} />
  <EventBigCard item={{ ...baseItem, status: 'past' }} />
  <EventBigCard item={{ ...baseItem, status: 'cancelled' }} />
</Stack>`;

export const eventBigCardVirtualCode = `import { EventBigCard } from '@spteck/spfx-react-controls';

<EventBigCard
  item={{
    title: 'Fluent UI v9 Deep Dive',
    category: 'WEBINAR',
    description: 'A 90-minute session covering layout, theming, and accessibility in Fluent UI v9.',
    startDate: new Date('2026-10-05T16:00:00'),
    endDate: new Date('2026-10-05T17:30:00'),
    isVirtual: true,
    joinUrl: 'https://teams.microsoft.com/meet/example',
    organizer: 'Microsoft Design',
    attendees: 1500,
    imageUrl: 'https://picsum.photos/seed/fluentwebinar/600/400',
  }}
  linkUrl="https://example.com/webinar"
/>`;

export const eventBigCardListCode = `import { EventBigCard, Stack } from '@spteck/spfx-react-controls';

const events = [
  {
    id: '1',
    title: 'SharePoint Hackathon 2026',
    category: 'CONFERENCE',
    description: 'A two-day hands-on event focused on building modern intranet solutions.',
    startDate: new Date('2026-09-15T09:00:00'),
    endDate: new Date('2026-09-16T18:00:00'),
    location: 'Lisbon, Portugal',
    organizer: 'SPTeck',
    imageUrl: 'https://picsum.photos/seed/spconf/600/400',
  },
  {
    id: '2',
    title: 'Microsoft Build 2026',
    category: 'KEYNOTE',
    description: 'Annual developer conference — explore the latest in AI, Azure, and the Microsoft ecosystem.',
    startDate: new Date('2026-05-20T09:00:00'),
    endDate: new Date('2026-05-22T17:00:00'),
    location: 'Seattle, WA',
    organizer: 'Microsoft',
    imageUrl: 'https://picsum.photos/seed/msbuild/600/400',
  },
];

<Stack direction="vertical" gap="m">
  {events.map(ev => (
    <EventBigCard key={ev.id} item={ev} />
  ))}
</Stack>`;
