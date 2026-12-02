import React from 'react';
import { tokens } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { EventCard, Stack, Grid } from '@spteck/spfx-react-controls';
import { eventCardProps } from '../../data/componentProps';
import {
  eventCardBasicCode,
  eventCardNoImageCode,
  eventCardOverlayCode,
  eventCardAllDayCode,
  eventCardStatusCode,
  eventCardOverdueCode,
  eventCardAttendeesCode,
  eventCardGridCode,
} from '../../data/eventCardShowcaseCodeSamples';

const previewStyle = {
  backgroundColor: tokens.colorNeutralBackground3,
  padding: 16,
  borderRadius: 8,
};

const gridEvents = [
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
  {
    id: '3',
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
  },
];

const baseStatusItem = {
  title: 'Project Kick-off',
  category: 'MEETING',
  description: 'Initial meeting to align scope, timeline, and resources.',
  startDate: new Date('2026-06-01T14:00:00'),
  endDate: new Date('2026-06-01T15:00:00'),
  location: 'Room A',
};

export const EventCardShowcase: React.FC = () => {
  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="EventCard"
        description="A vertical card with image, category badge, title, date/time, location, and organizer — perfect for event listings and calendars."
      />

      {/* ─── Basic ─── */}
      <ShowcaseSection
        title="Basic"
        description="Standard event card with image, category, headline, date range, location, and organizer."
        properties={eventCardProps}
        code={eventCardBasicCode}
        previewStyle={previewStyle}
      >
        <Stack width={300}>
          <EventCard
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
          />
        </Stack>
      </ShowcaseSection>

      {/* ─── No image ─── */}
      <ShowcaseSection
        title="Virtual Event (no image)"
        description="When no imageUrl is supplied the card shows a date-badge placeholder instead. isVirtual enables a Teams badge and Join button."
        code={eventCardNoImageCode}
        previewStyle={previewStyle}
      >
        <Stack width={300}>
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
          />
        </Stack>
      </ShowcaseSection>

      {/* ─── Overlay ─── */}
      <ShowcaseSection
        title="Overlay Variant"
        description="Set variant='overlay' to render the image full-bleed with content over a gradient."
        code={eventCardOverlayCode}
        previewStyle={previewStyle}
      >
        <Stack width={300}>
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
          />
        </Stack>
      </ShowcaseSection>

      {/* ─── All-day ─── */}
      <ShowcaseSection
        title="All-Day Event"
        description="Set isAllDay to replace the time range with 'All day'."
        code={eventCardAllDayCode}
        previewStyle={previewStyle}
      >
        <Stack width={300}>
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
          />
        </Stack>
      </ShowcaseSection>

      {/* ─── Status badges ─── */}
      <ShowcaseSection
        title="Status Badges"
        description="Use the status prop to display upcoming, ongoing, past, or cancelled badges."
        code={eventCardStatusCode}
        previewStyle={previewStyle}
      >
        <Stack direction="horizontal" gap="m" wrap>
          {(['upcoming', 'ongoing', 'past', 'cancelled'] as const).map((status) => (
            <Stack key={status} width={240}>
              <EventCard item={{ ...baseStatusItem, status }} />
            </Stack>
          ))}
        </Stack>
      </ShowcaseSection>

      {/* ─── Overdue ─── */}
      <ShowcaseSection
        title="Overdue / Warning"
        description="Set isOverDue to accent the card with an amber warning colour."
        code={eventCardOverdueCode}
        previewStyle={previewStyle}
      >
        <Stack width={300}>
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
          />
        </Stack>
      </ShowcaseSection>

      {/* ─── Attendees & Organizer ─── */}
      <ShowcaseSection
        title="Attendees &amp; Organizer"
        description="Use attendees, maxAttendees, and organizer to surface capacity and ownership in the meta row."
        code={eventCardAttendeesCode}
        previewStyle={previewStyle}
      >
        <Stack width={300}>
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
          />
        </Stack>
      </ShowcaseSection>

      {/* ─── Grid ─── */}
      <ShowcaseSection
        title="Event Grid"
        description="Compose multiple EventCards into a responsive grid using the Grid layout primitive."
        code={eventCardGridCode}
        previewStyle={previewStyle}
      >
        <Grid   verticalSpacing={"m"} horizontalSpacing={"m"}  styles={{
            gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 240px))',
          
        }} >
          {gridEvents.map((ev) => (
            <EventCard key={ev.id} item={ev} />
          ))}
        </Grid>
      </ShowcaseSection>
    </Stack>
  );
};
