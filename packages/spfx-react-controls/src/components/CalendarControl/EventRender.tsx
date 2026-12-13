/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from 'react';

import { EventPopoverCard } from './EventPopoverCard';
import { IEvent } from './models/IEvents';
import { mergeClasses } from '@fluentui/react-components';
import { useUtils } from './hooks/useUtils';
import { useWeekViewStyles } from './hooks/useWeekViewStyles';
import type { Locale } from 'date-fns';

interface IEventRendererProps {
  event: IEvent;
  eventCount: number;
  spanSlots: number;
  rowHeight: number;
  eventIndex: number;
  view: 'day' | 'week';
  locale: Locale;
  timeZone: string;
}

export const EventRenderer: React.FC<IEventRendererProps> = ({
  event,
  eventCount,
  spanSlots,
  rowHeight,
  eventIndex,
  view,
  locale,
  timeZone,
}) => {
  const { styles, appyDynamicStyles } = useWeekViewStyles();
  const { getEventColors, getCalendarColors } = useUtils();
  const colors = event.hexColor
    ? { backgroundColor: event.hexColor, hoverColor: event.hexColor }
    : event.color
      ? getCalendarColors(event.color)
      : getEventColors(event.category as string);

  const customOnRenderEvent =
    view === 'day'
      ? event.onRenderInDayView?.(event)
      : event.onRenderInWeekView?.(event);

  if (React.isValidElement(customOnRenderEvent)) {
    return React.cloneElement(customOnRenderEvent as React.ReactElement, {
      event,
      className: mergeClasses(
        (customOnRenderEvent.props as any).className,
        styles.eventCard,
        appyDynamicStyles(eventIndex, eventCount, rowHeight, spanSlots)
      ),
      style: {
        ...(customOnRenderEvent.props as any).style,
      },
    });
  }

  // Return  default card
  return (
    <EventPopoverCard
      key={event.id}
      event={event}
      colors={colors}
      spanSlots={spanSlots}
      rowHeight={rowHeight}
      eventIndex={eventIndex}
      eventCount={eventCount}
      locale={locale}
      timeZone={timeZone}
    />
  );
};
