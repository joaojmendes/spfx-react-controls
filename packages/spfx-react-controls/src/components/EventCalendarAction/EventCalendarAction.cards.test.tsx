// @vitest-environment happy-dom

import * as React from 'react';
import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it } from 'vitest';

import type { IEventItem } from '../../models/IEventItem';
import { EventBigCard } from '../EventBigCard';
import { EventCard } from '../EventCard';
import { EventCardCompact } from '../EventCardCompact';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const eventWithCategoryAndStatus: IEventItem = {
  id: 'event-with-category',
  title: 'Fluent UI workshop',
  category: 'Workshop',
  description: 'Build reusable Fluent UI controls.',
  startDate: '2026-08-13T18:00:00.000Z',
  endDate: '2026-08-13T19:00:00.000Z',
  status: 'ongoing',
};

const plainEvent: IEventItem = {
  id: 'plain-event',
  title: 'Community meetup',
  startDate: '2026-09-01T18:00:00.000Z',
};

let root: Root | undefined;

afterEach(async () => {
  if (root) {
    await React.act(async () => root?.unmount());
    root = undefined;
  }

  document.body.replaceChildren();
});

async function render(element: React.ReactElement): Promise<HTMLElement> {
  const host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);

  await React.act(async () => {
    root?.render(<FluentProvider theme={webLightTheme}>{element}</FluentProvider>);
  });

  return host;
}

const getCalendarActions = (host: HTMLElement): NodeListOf<HTMLButtonElement> =>
  host.querySelectorAll<HTMLButtonElement>('button[aria-label="Add to calendar"]');

describe('event card calendar actions', () => {
  it('renders exactly one action in every event card variant', async () => {
    const host = await render(
      <>
        <EventCard item={eventWithCategoryAndStatus} />
        <EventCard item={eventWithCategoryAndStatus} variant="overlay" />
        <EventBigCard item={eventWithCategoryAndStatus} />
        <EventBigCard item={eventWithCategoryAndStatus} variant="overlay" />
        <EventCardCompact item={eventWithCategoryAndStatus} />
        <EventCardCompact item={eventWithCategoryAndStatus} variant="overlay" />
      </>,
    );

    expect(getCalendarActions(host)).toHaveLength(6);
  });

  it('keeps the action when an event has no category or visible status', async () => {
    const host = await render(
      <>
        <EventCard item={plainEvent} showStatus={false} />
        <EventCard item={plainEvent} variant="overlay" showStatus={false} />
        <EventBigCard item={plainEvent} showStatus={false} />
        <EventBigCard item={plainEvent} variant="overlay" showStatus={false} />
        <EventCardCompact item={plainEvent} showStatus={false} />
        <EventCardCompact item={plainEvent} variant="overlay" showStatus={false} />
      </>,
    );

    expect(getCalendarActions(host)).toHaveLength(6);
  });

  it('places the compact card status and calendar action in the same flow row', async () => {
    const host = await render(<EventCardCompact item={eventWithCategoryAndStatus} />);
    const calendarAction = getCalendarActions(host)[0];
    const statusBadge = host.querySelector('.fui-Badge');

    expect(statusBadge?.textContent).toBe('Live');
    expect(statusBadge?.parentElement).toBe(calendarAction.parentElement?.parentElement);
  });

  it('does not render the action when it is disabled', async () => {
    const host = await render(
      <>
        <EventCard item={eventWithCategoryAndStatus} showAddToCalendar={false} />
        <EventCard
          item={eventWithCategoryAndStatus}
          variant="overlay"
          showAddToCalendar={false}
        />
        <EventBigCard item={eventWithCategoryAndStatus} showAddToCalendar={false} />
        <EventBigCard
          item={eventWithCategoryAndStatus}
          variant="overlay"
          showAddToCalendar={false}
        />
        <EventCardCompact item={eventWithCategoryAndStatus} showAddToCalendar={false} />
        <EventCardCompact
          item={eventWithCategoryAndStatus}
          variant="overlay"
          showAddToCalendar={false}
        />
      </>,
    );

    expect(getCalendarActions(host)).toHaveLength(0);
  });
});
