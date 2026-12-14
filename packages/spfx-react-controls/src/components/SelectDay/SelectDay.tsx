import * as React from 'react';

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
import type { Locale } from 'date-fns';
import { toZonedTime } from 'date-fns-tz';

import { Calendar } from '@fluentui/react-calendar-compat'; // Assuming Fluent UI's Calendar is installed
import { useSelectControlsStrings } from '../../hooks/useLocalizationStrings';
import { resolveLocale } from '../CompactCalendar/resolveLocale';

export interface ISelectDayProps {
  onSelected: (date: Date) => void; // Returns the selected date
  value?: Date; // Initial date value
  locale?: string | Locale;
  timeZone?: string;
}

export const SelectDay: React.FunctionComponent<ISelectDayProps> = React.memo(
  (props: React.PropsWithChildren<ISelectDayProps>) => {
    const { onSelected, value, locale, timeZone: timeZoneProp } = props;
    const strings = useSelectControlsStrings();
    const dateFnsLocale = React.useMemo(() => resolveLocale(locale), [locale]);
    const timeZone = timeZoneProp ?? Intl.DateTimeFormat().resolvedOptions().timeZone;

    // State for selected date
    const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(
      value ?? new Date()
    );
    const [selectedLabel, setSelectedLabel] = React.useState<string>(() => {
      const initialDate = value ?? new Date();
      return format(toZonedTime(initialDate, timeZone), 'PP', { locale: dateFnsLocale });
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
          const zonedDate = toZonedTime(date, timeZone);

          setSelectedDate(zonedDate);
          setSelectedLabel(format(zonedDate, 'PP', { locale: dateFnsLocale }));
          onSelected(zonedDate);
          setOpen(false);
        }
      },
      [dateFnsLocale, onSelected, timeZone]
    );

    return (
      <Menu open={open} onOpenChange={onOpenChange}>
        <MenuTrigger disableButtonEnhancement>
          <MenuButton
            shape="circular"
            icon={<MonthIcon />}
             
            aria-label={`${strings.selectDate}: ${selectedLabel}`}
          >
            {selectedLabel}
          </MenuButton>
        </MenuTrigger>
        <MenuPopover style={{ maxWidth: 'fit-content' }}>
          <MenuList>
            <Calendar
            
              highlightSelectedMonth
              showGoToToday
              onSelectDate={onSelectDate}
              value={selectedDate}
            />
          </MenuList>
        </MenuPopover>
      </Menu>
    );
  }
);
