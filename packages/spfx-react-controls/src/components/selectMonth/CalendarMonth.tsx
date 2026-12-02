import * as React from 'react';

import { Calendar, DateRangeType } from "@fluentui/react-calendar-compat";

import { ICalendarMonthStrings } from '../calendarControl/models/IStrings';
import { css } from '@emotion/css';
import { useCalendarStrings } from '../../hooks/useLocalizationStrings';

const useCalendarStyles = () => {
  return {
    root: css({
      outline: "none",
    }),
  };
};

export interface ICalendarMonthProps {
  onDateChange: (date: Date) => void;
  defaultSelectedDate?: Date;
  onDismiss: () => void;
  // Optional strings prop for localization
  strings?: ICalendarMonthStrings;
}

export const CalendarMonth: React.FunctionComponent<ICalendarMonthProps> = (
  props: React.PropsWithChildren<ICalendarMonthProps>
) => {
  const { onDateChange, defaultSelectedDate, onDismiss, strings: propStrings } = props;
  const calendarStrings = useCalendarStrings();
  const strings = propStrings ?? calendarStrings.calendarMonth;
  const styles = useCalendarStyles();
  const [selectedDate, setSelectedDate] = React.useState<Date>(defaultSelectedDate ?? new Date());

  const onSelectDate = React.useCallback((date: Date, _selectedDateRangeArray?: Date[] | undefined): void => {
    setSelectedDate(date);
    onDateChange(date);
    onDismiss();
  }, [onDateChange, onDismiss]);

  return (
    <>
      <Calendar
        className={styles.root}
        dateRangeType={DateRangeType.Month}
        highlightSelectedMonth
        isDayPickerVisible={false}
        onSelectDate={onSelectDate}
        value={selectedDate}
        onDismiss={onDismiss}
        showGoToToday={false}
        allFocusable={false}
        strings={strings}
      />
    </>
  );
};
