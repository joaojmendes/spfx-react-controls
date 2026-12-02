/* EventCard Showcase — Code Samples */

export const eventCardBasicCode = `import { EventCard } from '@spteck/spfx-react-controls';

<EventCard
  item={{
    title: 'SharePoint Hackathon 2026',
    category: 'CONFERENCE',
    description: 'A two-day hands-on event focused on building modern intranet solutions with SharePoint and Microsoft 365.',
    startDate: new Date('2026-09-15T09:00:00'),
    endDate: new Date('2026-09-16T18:00:00'),
    location: 'Lisbon, Portugal',
    organizer: 'SPTeck',
    imageUrl: 'https://picsum.photos/seed/spconf/600/400',
  }}
  linkUrl="https://example.com/event"
/>`;

export const eventCardNoImageCode = `import { EventCard } from '@spteck/spfx-react-controls';

<EventCard
  item={{
    title: 'Weekly Team Sync',
    category: 'MEETING',
    description: 'Cross-functional stand-up to align on sprint goals and blockers.',
    startDate: new Date('2026-07-14T10:00:00'),
    endDate: new Date('2026-07-14T10:30:00'),
    location: 'Teams',
    isVirtual: true,
    joinUrl: 'https://teams.microsoft.com/meet/example',
    organizer: 'Platform Team',
  }}
/>`;

export const eventCardOverlayCode = `import { EventCard } from '@spteck/spfx-react-controls';

<EventCard
  variant="overlay"
  item={{
    title: 'Microsoft Build 2026',
    category: 'KEYNOTE',
    description: 'Annual developer conference — explore the latest in AI, Azure, and the Microsoft ecosystem.',
    startDate: new Date('2026-05-20T09:00:00'),
    endDate: new Date('2026-05-22T17:00:00'),
    location: 'Seattle, WA',
    organizer: 'Microsoft',
    imageUrl: 'https://picsum.photos/seed/msbuild/600/400',
    attendees: 3200,
  }}
  linkUrl="https://example.com/build"
/>`;

export const eventCardAllDayCode = `import { EventCard } from '@spteck/spfx-react-controls';

<EventCard
  item={{
    title: 'Company Offsite Day',
    category: 'OFFSITE',
    description: 'Full-day team building event at the countryside retreat.',
    startDate: new Date('2026-08-22'),
    isAllDay: true,
    location: 'Sintra, Portugal',
    organizer: 'HR Team',
    attendees: 85,
    maxAttendees: 100,
    imageUrl: 'https://picsum.photos/seed/offsite/600/400',
  }}
/>`;

export const eventCardStatusCode = `import { EventCard } from '@spteck/spfx-react-controls';
import { Stack } from '@spteck/spfx-react-controls';

const baseItem = {
  title: 'Project Kick-off',
  category: 'MEETING',
  startDate: new Date('2026-06-01T14:00:00'),
  endDate: new Date('2026-06-01T15:00:00'),
  location: 'Room A',
};

<Stack direction="horizontal" gap="m" wrap>
  <EventCard item={{ ...baseItem, status: 'upcoming' }} />
  <EventCard item={{ ...baseItem, status: 'ongoing' }} />
  <EventCard item={{ ...baseItem, status: 'past' }} />
  <EventCard item={{ ...baseItem, status: 'cancelled' }} />
</Stack>`;

export const eventCardOverdueCode = `import { EventCard } from '@spteck/spfx-react-controls';

<EventCard
  item={{
    title: 'Compliance Training — Deadline Today',
    category: 'TRAINING',
    description: 'Mandatory annual compliance and security awareness training.',
    startDate: new Date('2026-03-31T09:00:00'),
    endDate: new Date('2026-03-31T10:00:00'),
    location: 'Online',
    isVirtual: true,
    status: 'past',
  }}
  isOverDue
/>`;

export const eventCardAttendeesCode = `import { EventCard } from '@spteck/spfx-react-controls';

<EventCard
  item={{
    title: 'Design System Guild — Q3 Review',
    category: 'WORKSHOP',
    description: 'Quarterly review of component adoption, accessibility scores, and roadmap priorities.',
    startDate: new Date('2026-10-08T14:00:00'),
    endDate: new Date('2026-10-08T16:00:00'),
    location: 'Auditorium B',
    organizer: 'UX Chapter',
    attendees: 62,
    maxAttendees: 80,
    imageUrl: 'https://picsum.photos/seed/guild/600/400',
  }}
  linkUrl="https://example.com/event"
/>`;

export const eventCardGridCode = `import { EventCard } from '@spteck/spfx-react-controls';
import { Grid } from '@spteck/spfx-react-controls';

const events = [
  {
    id: '1',
    title: 'SharePoint Hackathon 2026',
    category: 'CONFERENCE',
    startDate: new Date('2026-09-15T09:00:00'),
    endDate: new Date('2026-09-16T18:00:00'),
    location: 'Lisbon, Portugal',
    imageUrl: 'https://picsum.photos/seed/spconf/600/400',
  },
  {
    id: '2',
    title: 'Microsoft Build 2026',
    category: 'KEYNOTE',
    startDate: new Date('2026-05-20T09:00:00'),
    location: 'Seattle, WA',
    imageUrl: 'https://picsum.photos/seed/msbuild/600/400',
  },
  {
    id: '3',
    title: 'Company Offsite Day',
    category: 'OFFSITE',
    startDate: new Date('2026-08-22'),
    isAllDay: true,
    location: 'Sintra, Portugal',
    imageUrl: 'https://picsum.photos/seed/offsite/600/400',
  },
];

<Grid cols={3} minItemWidth={260}>
  {events.map(ev => (
    <EventCard key={ev.id} item={ev} />
  ))}
</Grid>`;
