import React from 'react';
import { tokens } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { EventMiniCard, EventMiniList, Stack } from '@spteck/spfx-react-controls';
import { eventMiniCardProps, eventMiniListProps } from '../../data/componentProps';
import {
  eventMiniListBasicCode,
  eventMiniListEmptyCode,
  eventMiniListClickableCode,
  eventMiniCardCode,
  eventMiniListWithImagesCode,
} from '../../data/eventMiniListShowcaseCodeSamples';

const previewStyle: React.CSSProperties = {
  backgroundColor: tokens.colorNeutralBackground3,
  padding: 16,
  borderRadius: 8,
  display: 'flex',
  justifyContent: 'center',
};

const sampleEvents = [
  {
    id: '1',
    title: 'SharePoint Hackathon 2026',
    startDate: new Date('2026-09-15T09:00:00'),
    endDate: new Date('2026-09-15T18:00:00'),
  },
  {
    id: '2',
    title: 'Microsoft Build 2026',
    startDate: new Date('2026-05-20T09:00:00'),
    endDate: new Date('2026-05-22T17:00:00'),
  },
  {
    id: '3',
    title: 'Weekly Team Sync',
    startDate: new Date('2026-07-14T10:00:00'),
    endDate: new Date('2026-07-14T10:30:00'),
  },
  {
    id: '4',
    title: 'Company All-Hands Q3',
    startDate: new Date('2026-07-10T14:00:00'),
    endDate: new Date('2026-07-10T15:30:00'),
  },
];

const imageEvents = [
  {
    id: 'i1',
    title: 'SharePoint Hackathon 2026',
    startDate: new Date('2026-09-15T09:00:00'),
    endDate: new Date('2026-09-15T18:00:00'),
    imageUrl: 'https://picsum.photos/seed/spconf/90/90',
  },
  {
    id: 'i2',
    title: 'Microsoft Build 2026',
    startDate: new Date('2026-05-20T09:00:00'),
    endDate: new Date('2026-05-22T17:00:00'),
    imageUrl: 'https://picsum.photos/seed/msbuild/90/90',
  },
  {
    id: 'i3',
    title: 'Weekly Team Sync',
    startDate: new Date('2026-07-14T10:00:00'),
    endDate: new Date('2026-07-14T10:30:00'),
  },
];

const allDayEvent = {
  id: 'a1',
  title: 'Company Off-site Day',
  startDate: new Date('2026-08-22'),
  isAllDay: true,
};

export const EventMiniListShowcase: React.FC = () => {
  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Event Mini List"
        description="A compact event list in the OOB SharePoint style — date badge on the left, title and time on the right. Max-width 400 px by default. Includes an empty state for zero-event scenarios."
      />

      {/* Basic list */}
      <ShowcaseSection
        title="Basic List"
        description="Renders a compact vertical list of events. Each card shows a month/day badge and the event title with its formatted time range."
        code={eventMiniListBasicCode}
        properties={eventMiniListProps}
        previewStyle={previewStyle}
      >
        <EventMiniList
          title="Upcoming Events"
          items={sampleEvents}
        />
      </ShowcaseSection>

      {/* Empty state */}
      <ShowcaseSection
        title="Empty State"
        description="When no events are available the list renders a placeholder card with a calendar icon and configurable message text."
        code={eventMiniListEmptyCode}
        properties={eventMiniListProps}
        previewStyle={previewStyle}
      >
        <EventMiniList
          items={[]}
          emptyStateTitle="No upcoming events"
          emptyStateDescription="When you add an event, it will show here where your readers can see it."
        />
      </ShowcaseSection>

      {/* With images */}
      <ShowcaseSection
        title="With Thumbnail Images"
        description="When imageUrl is provided the date badge is replaced by a 64×64 thumbnail. Cards without an image fall back to the date badge — you can mix both in the same list."
        code={eventMiniListWithImagesCode}
        properties={eventMiniListProps}
        previewStyle={previewStyle}
      >
        <EventMiniList
          title="Upcoming Events"
          items={imageEvents}
        />
      </ShowcaseSection>

      {/* Single card */}
      <ShowcaseSection
        title="EventMiniCard — single card"
        description="Use EventMiniCard directly when you need full control over the container. Supports imageUrl (thumbnail replaces date badge), linkUrl and onClick for interactive cards."
        code={eventMiniCardCode}
        properties={eventMiniCardProps}
        previewStyle={{ ...previewStyle }}
      >
        <Stack direction="vertical" gap="s" style={{ width: '100%', maxWidth: 400 }}>
          <EventMiniCard
            item={{
              title: 'SharePoint Hackathon 2026',
              startDate: new Date('2026-09-15T09:00:00'),
              endDate: new Date('2026-09-15T18:00:00'),
              imageUrl: 'https://picsum.photos/seed/spconf/90/90',
            }}
            linkUrl="https://example.com/event"
          />
          <EventMiniCard
            item={{
              title: 'Weekly Team Sync',
              startDate: new Date('2026-07-14T10:00:00'),
              endDate: new Date('2026-07-14T10:30:00'),
            }}
          />
          <EventMiniCard
            item={allDayEvent}
          />
        </Stack>
      </ShowcaseSection>

      {/* Clickable / interactive */}
      <ShowcaseSection
        title="Clickable Items"
        description="Pass an onClick handler to EventMiniList to make every card interactive. The handler receives the IEventItem and the mouse event."
        code={eventMiniListClickableCode}
        properties={eventMiniListProps}
        previewStyle={previewStyle}
      >
        <EventMiniList
          title="Events (click any)"
          items={sampleEvents.slice(0, 3)}
          onClick={() => undefined}
        />
      </ShowcaseSection>
    </Stack>
  );
};
