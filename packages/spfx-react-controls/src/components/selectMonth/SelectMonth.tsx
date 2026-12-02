/* eslint-disable @typescript-eslint/no-var-requires */
/* eslint-disable @typescript-eslint/no-floating-promises */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-empty */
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

import { CalendarMonth } from './CalendarMonth';
import { format } from 'date-fns';
import type { Locale } from 'date-fns';
import { useCalendarStrings, useSelectControlsStrings } from '../../hooks/useLocalizationStrings';
import { resolveLocale } from '../CompactCalendar/resolveLocale';

export interface ISelectMonthProps {
  onSelected: (date: Date) => void;
  value?: Date;
  locale?: string | Locale;
}



export const SelectMonth: React.FunctionComponent<ISelectMonthProps> = (
  props: React.PropsWithChildren<ISelectMonthProps>
) => {
  const { onSelected, value, locale } = props;
  const strings = useSelectControlsStrings();
  const calendarStrings = useCalendarStrings();
  const dateFnsLocale = React.useMemo(() => resolveLocale(locale), [locale]);
 

  const Calendar = bundleIcon(CalendarMonthFilled, CalendarMonthRegular);
  const [selectedDate, setSelectedDate] = React.useState<Date>(value ?? new Date());

  React.useEffect(() => {
    onSelected(value ?? new Date());
    setSelectedDate(value ?? new Date());
  }, [value]);

  const [open, setOpen] = React.useState(false);
  const onOpenChange: MenuProps["onOpenChange"] = (_e, data) => {
    setOpen(data.open);
  };

  const onDateChange = React.useCallback((date: Date) => {
    onSelected(date);
    setSelectedDate(date);
  }, []);

  return (
    <>
      <Menu open={open} onOpenChange={onOpenChange}>
        <MenuTrigger disableButtonEnhancement>
          <MenuButton shape="circular" icon={<Calendar />}  aria-label={`${strings.selectMonth}: ${format(selectedDate, "MMMM yyyy", { locale: dateFnsLocale })}`}>
            {format(selectedDate, "MMMM yyyy", { locale: dateFnsLocale })}
          </MenuButton>
        </MenuTrigger>
        <MenuPopover>
          <MenuList>
            <CalendarMonth
              onDateChange={onDateChange}
              defaultSelectedDate={selectedDate}
              strings={calendarStrings.calendarMonth}
              onDismiss={() => {
                setOpen(false);
              }}
            />
          </MenuList>
        </MenuPopover>
      </Menu>
    </>
  );
};
