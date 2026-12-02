import * as React from 'react';

import {
  Calendar,
  DateRangeType,
} from '@fluentui/react-calendar-compat';
import {
  CalendarMonthFilled,
  CalendarMonthRegular,
  bundleIcon,
} from '@fluentui/react-icons';
import {
  Menu,
  MenuButton,
  MenuList,
  MenuPopover,
  MenuProps,
  MenuTrigger,
} from '@fluentui/react-components';
import { format } from 'date-fns';
import type { Day, Locale } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';

import { ISelectWeekStrings } from '../calendarControl/models/IStrings';
import { useCalendarStrings, useSelectControlsStrings } from '../../hooks/useLocalizationStrings';
import { resolveLocale } from '../CompactCalendar/resolveLocale';

export interface ISelectWeekProps {
  onSelected: (week: { startDate: Date; endDate: Date }) => void; // Returns start and end dates as Date objects
  value?: Date; // Start date as a Date object
  // Optional strings prop for localization
  strings?: ISelectWeekStrings;
  locale?: string | Locale;
  timeZone?: string;
  firstDayOfWeek?: Day;
}

const formatWeekLabel = (week: { start: Date; end: Date }, locale: Locale): string => {
  const startMonth = format(week.start, 'MMM', { locale });
  const endMonth = format(week.end, 'MMM', { locale });
  const startYear = format(week.start, 'yyyy', { locale });
  const endYear = format(week.end, 'yyyy', { locale });

  if (startYear !== endYear) {
    return `${format(week.start, 'PP', { locale })} – ${format(week.end, 'PP', { locale })}`;
  } else if (startMonth !== endMonth) {
    return `${format(week.start, 'd MMM', { locale })} – ${format(week.end, 'PP', { locale })}`;
  } else {
    return `${format(week.start, 'd', { locale })} – ${format(week.end, 'PP', { locale })}`;
  }
};

const getWeekRange = (date: Date, timeZone: string, firstDayOfWeek: Day) => {
  const zonedDate = toZonedTime(date, timeZone);

  const start = new Date(zonedDate);
  start.setDate(zonedDate.getDate() - ((zonedDate.getDay() - firstDayOfWeek + 7) % 7));

  const end = new Date(start);
  end.setDate(start.getDate() + 6); // End of the week (Saturday)

  return {
    start: toZonedTime(start, timeZone),
    end: toZonedTime(end, timeZone),
  };
};

export const SelectWeek: React.FunctionComponent<ISelectWeekProps> = React.memo(
  (props: React.PropsWithChildren<ISelectWeekProps>) => {
    const { onSelected, value, strings: propStrings, locale, timeZone: timeZoneProp, firstDayOfWeek: firstDayOfWeekProp } = props;
    const calendarStrings = useCalendarStrings();
    const strings = propStrings ?? calendarStrings.selectWeek;
    const selectControlStrings = useSelectControlsStrings();
    const dateFnsLocale = React.useMemo(() => resolveLocale(locale), [locale]);
    const timeZone = timeZoneProp ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
    const firstDayOfWeek = firstDayOfWeekProp ?? dateFnsLocale.options?.weekStartsOn ?? 0;

    const dateRangeType: DateRangeType = DateRangeType.Week;

    // State for selected week
    const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(
      value ?? new Date()
    );
    const [selectedWeek, setSelectedWeek] = React.useState<string>(() => {
      const newValue = value ?? new Date();
      if (newValue) {
        const weekRange = getWeekRange(newValue, timeZone, firstDayOfWeek);
        return formatWeekLabel(weekRange, dateFnsLocale);
      }
      return strings.selectWeekPlaceholder;
    });

    const [open, setOpen] = React.useState(false);

    const onOpenChange: MenuProps['onOpenChange'] = React.useCallback(
      (
        _e: any,
        data: { open: boolean | ((prevState: boolean) => boolean) }
      ) => {
        setOpen(data.open);
      },
      []
    );

    const MonthIcon = React.useMemo(
      () => bundleIcon(CalendarMonthFilled, CalendarMonthRegular),
      []
    );

    const onSelectDate = React.useCallback(
      (date: Date | null | undefined) => {
        if (date) {
          setSelectedDate(date);
          const weekRange = getWeekRange(date, timeZone, firstDayOfWeek);
          const weekLabel = formatWeekLabel(weekRange, dateFnsLocale);

          setSelectedWeek(weekLabel);
          onSelected({ startDate: weekRange.start, endDate: weekRange.end });
          setOpen(false);
        }
      },
      [dateFnsLocale, firstDayOfWeek, onSelected, timeZone]
    );

    return (
      <Menu open={open} onOpenChange={onOpenChange}>
        <MenuTrigger disableButtonEnhancement>
          <MenuButton
            shape="circular"
            icon={<MonthIcon />}
            style={{ minWidth: '200px' }}
            aria-label={`${selectControlStrings.selectWeek}: ${selectedWeek}`}
          >
            {selectedWeek}
          </MenuButton>
        </MenuTrigger>
        <MenuPopover style={{ maxWidth: 'fit-content' }}>
          <MenuList>
            <Calendar
              dateRangeType={dateRangeType}
              highlightSelectedMonth
              showGoToToday
              onSelectDate={onSelectDate}
              value={selectedDate}
              firstDayOfWeek={firstDayOfWeek}
            />
          </MenuList>
        </MenuPopover>
      </Menu>
    );
  }
);
