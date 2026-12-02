import React from 'react';
import { tokens } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { EventCardCompact, Stack } from '@spteck/spfx-react-controls';
import { eventCardCompactProps } from '../../data/componentProps';
import {
  eventCardCompactBasicCode,
  eventCardCompactNoImageCode,
  eventCardCompactVariantsCode,
  eventCardCompactImagePositionCode,
  eventCardCompactStatusCode,
  eventCardCompactListCode,
} from '../../data/eventCardCompactShowcaseCodeSamples';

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

const baseStatusItem = {
  title: 'Project Kick-off',
  category: 'MEETING',
  startDate: new Date('2026-06-01T14:00:00'),
  endDate: new Date('2026-06-01T15:00:00'),
  location: 'Room A',
};

const variantItem = {
  title: 'Microsoft Build 2026',
  category: 'KEYNOTE',
  startDate: new Date('2026-05-20T09:00:00'),
  endDate: new Date('2026-05-22T17:00:00'),
  location: 'Seattle, WA',
  imageUrl: 'https://picsum.photos/seed/msbuild/90/90',
};

const imagePositionItem = {
  title: 'Company Offsite Day',
  category: 'OFFSITE',
  startDate: new Date('2026-08-22'),
  isAllDay: true,
  location: 'Sintra, Portugal',
  imageUrl: 'https://picsum.photos/seed/offsite/90/90',
};

export const EventCardCompactShowcase: React.FC = () => {
  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="EventCard Compact"
        description="A compact horizontal card with a small thumbnail, category badge, title, and date — ideal for dense event lists and sidebars."
      />

      {/* ─── Basic ─── */}
      <ShowcaseSection
        title="Basic"
        description="Standard compact card with thumbnail on the left, category, title, date, and location."
        properties={eventCardCompactProps}
        code={eventCardCompactBasicCode}
        previewStyle={previewStyle}
      >
        <Stack width={400}>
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
          />
        </Stack>
      </ShowcaseSection>

      {/* ─── No image ─── */}
      <ShowcaseSection
        title="No Image"
        description="Without an imageUrl, the card renders a date-badge placeholder in place of the thumbnail."
        code={eventCardCompactNoImageCode}
        previewStyle={previewStyle}
      >
        <Stack width={400}>
          <EventCardCompact
            item={{
              title: 'Weekly Team Sync',
              category: 'MEETING',
              startDate: new Date('2026-07-14T10:00:00'),
              endDate: new Date('2026-07-14T10:30:00'),
              location: 'Teams',
              isVirtual: true,
            }}
          />
        </Stack>
      </ShowcaseSection>

      {/* ─── Variants ─── */}
      <ShowcaseSection
        title="Variants"
        description="Three visual variants: default (bordered), flat (no border), and overlay (image fills the card background)."
        code={eventCardCompactVariantsCode}
        previewStyle={previewStyle}
      >
        <Stack direction="vertical" gap="m" width={400}>
          {(['default', 'flat', 'overlay'] as const).map((variant) => (
            <EventCardCompact key={variant} item={variantItem} variant={variant} />
          ))}
        </Stack>
      </ShowcaseSection>

      {/* ─── Image position ─── */}
      <ShowcaseSection
        title="Image Position"
        description="Control whether the thumbnail appears on the left or the right with the imagePosition prop."
        code={eventCardCompactImagePositionCode}
        previewStyle={previewStyle}
      >
        <Stack direction="vertical" gap="m" width={400}>
          <EventCardCompact item={imagePositionItem} imagePosition="left" />
          <EventCardCompact item={imagePositionItem} imagePosition="right" />
        </Stack>
      </ShowcaseSection>

      {/* ─── Status badges ─── */}
      <ShowcaseSection
        title="Status Badges"
        description="Use the status prop to display upcoming, ongoing, past, or cancelled badges."
        code={eventCardCompactStatusCode}
        previewStyle={previewStyle}
      >
        <Stack direction="vertical" gap="s" width={400}>
          {(['upcoming', 'ongoing', 'past', 'cancelled'] as const).map((status) => (
            <EventCardCompact key={status} item={{ ...baseStatusItem, status }} />
          ))}
        </Stack>
      </ShowcaseSection>

      {/* ─── Event list ─── */}
      <ShowcaseSection
        title="Event List"
        description="Compose multiple EventCardCompact items into a scrollable list."
        code={eventCardCompactListCode}
        previewStyle={previewStyle}
      >
        <Stack direction="vertical" gap="s" width={400}>
          {listEvents.map((ev) => (
            <EventCardCompact key={ev.id} item={ev} />
          ))}
        </Stack>
      </ShowcaseSection>
    </Stack>
  );
};
