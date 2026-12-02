import React from 'react';
import { tokens } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { EventBigCard, Stack } from '@spteck/spfx-react-controls';
import { eventBigCardProps } from '../../data/componentProps';
import {
  eventBigCardBasicCode,
  eventBigCardNoImageCode,
  eventBigCardOverlayCode,
  eventBigCardAllDayCode,
  eventBigCardStatusCode,
  eventBigCardVirtualCode,
  eventBigCardListCode,
} from '../../data/eventBigCardShowcaseCodeSamples';

const previewStyle = {
  backgroundColor: tokens.colorNeutralBackground3,
  padding: 16,
  borderRadius: 8,
};

const listEvents = [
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

const baseStatusItem = {
  title: 'Project Kick-off',
  category: 'MEETING',
  description: 'Initial meeting to align scope, timeline, and resources.',
  startDate: new Date('2026-06-01T14:00:00'),
  endDate: new Date('2026-06-01T15:00:00'),
  location: 'Room A',
  imageUrl: 'https://picsum.photos/seed/kickoff/600/400',
};

export const EventBigCardShowcase: React.FC = () => {
  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="EventBigCard"
        description="A large-format horizontal card with wide image, rich metadata, and optional overlay variant — ideal for feature event slots and hero sections."
      />

      {/* ─── Basic ─── */}
      <ShowcaseSection
        title="Basic"
        description="Full event card with image on the left, category badge, title, description, date, location, organizer, and attendee count."
        properties={eventBigCardProps}
        code={eventBigCardBasicCode}
        previewStyle={previewStyle}
      >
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
        />
      </ShowcaseSection>

      {/* ─── No image ─── */}
      <ShowcaseSection
        title="No Image"
        description="Without an imageUrl the card renders a date-badge placeholder on the left."
        code={eventBigCardNoImageCode}
        previewStyle={previewStyle}
      >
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
        />
      </ShowcaseSection>

      {/* ─── Overlay ─── */}
      <ShowcaseSection
        title="Overlay Variant"
        description="Set variant='overlay' to render the image full-bleed with a gradient and text over it."
        code={eventBigCardOverlayCode}
        previewStyle={previewStyle}
      >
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
        />
      </ShowcaseSection>

      {/* ─── All-day ─── */}
      <ShowcaseSection
        title="All-Day Event"
        description="Set isAllDay to replace the time range with 'All day'."
        code={eventBigCardAllDayCode}
        previewStyle={previewStyle}
      >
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
        />
      </ShowcaseSection>

      {/* ─── Status badges ─── */}
      <ShowcaseSection
        title="Status Badges"
        description="Use the status prop to display upcoming, ongoing, past, or cancelled badges."
        code={eventBigCardStatusCode}
        previewStyle={previewStyle}
      >
        <Stack direction="vertical" gap="m">
          {(['upcoming', 'ongoing', 'past', 'cancelled'] as const).map((status) => (
            <EventBigCard key={status} item={{ ...baseStatusItem, status }} />
          ))}
        </Stack>
      </ShowcaseSection>

      {/* ─── Virtual ─── */}
      <ShowcaseSection
        title="Virtual Event"
        description="Set isVirtual and joinUrl to show a Teams badge and a Join button."
        code={eventBigCardVirtualCode}
        previewStyle={previewStyle}
      >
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
        />
      </ShowcaseSection>

      {/* ─── List ─── */}
      <ShowcaseSection
        title="Event List"
        description="Stack multiple EventBigCards vertically to create a featured event feed."
        code={eventBigCardListCode}
        previewStyle={previewStyle}
      >
        <Stack direction="vertical" gap="m">
          {listEvents.map((ev) => (
            <EventBigCard key={ev.id} item={ev} />
          ))}
        </Stack>
      </ShowcaseSection>
    </Stack>
  );
};
