import * as React from "react";

import {
  ArrowDownFilled,
  ArrowDownRegular,
  ArrowUpFilled,
  ArrowUpRegular,
  CalendarTodayRegular,
  bundleIcon,
} from "@fluentui/react-icons";

import { Button, Tooltip } from "@fluentui/react-components";
import type { Day, Locale } from "date-fns";
import { ECalendarViews } from "./models/ECalendarViews";
import { IStrings, IToolbarStrings } from "./models/IStrings";
import { SelectCalendarView } from "./SelectCalendarView";
import { SelectDay } from "../SelectDay/SelectDay";
import { SelectMonth } from "../SelectMonth/SelectMonth";
import { SelectWeek } from "../SelectWeek/SelectWeek";
import { Stack as Stack } from "../Stack";

interface ToolbarProps {
  selectedView: ECalendarViews;
  onSelectedView: (view: ECalendarViews) => void;
  currentDate: Date;
  setCurrentDate: (date: Date) => void;
  onWeekChange: (date: Date) => void;
  onMonthChange: (date: Date) => void;
  onDayChange: (date: Date) => void;
  // Optional strings prop for localization
  strings?: IToolbarStrings;
  calendarStrings: IStrings;
  locale: Locale;
  timeZone: string;
  firstDayOfWeek: Day;
}

export const Toolbar: React.FC<ToolbarProps> = React.memo(
  ({
    selectedView,
    onSelectedView,
    currentDate,
    setCurrentDate,
    onWeekChange,
    onMonthChange,
    onDayChange,
    strings: propStrings,
    calendarStrings,
    locale,
    timeZone,
    firstDayOfWeek,
  }) => {
    const strings = propStrings ?? calendarStrings.toolbar;
    const ArrowDown = React.useMemo(
      () => bundleIcon(ArrowDownFilled, ArrowDownRegular),
      [],
    );
    const ArrowUp = React.useMemo(
      () => bundleIcon(ArrowUpFilled, ArrowUpRegular),
      [],
    );

    const onSelectWeek = React.useCallback(
      (week: { startDate: Date; endDate: Date }): void => {
        onWeekChange(week.startDate);
        setCurrentDate(week.startDate);
      },
      [onWeekChange, setCurrentDate],
    );

    const onSelectMonth = React.useCallback(
      (month: Date): void => {
        onMonthChange(month);
        setCurrentDate(month);
      },
      [onMonthChange, setCurrentDate],
    );

    const onSelectDay = React.useCallback(
      (day: Date): void => {
        onDayChange(day);
        setCurrentDate(day);
      },
      [onDayChange, setCurrentDate],
    );

    const RenderSelectView = React.useCallback((): JSX.Element => {
      switch (selectedView) {
        case ECalendarViews.Month:
          return (
            <SelectMonth
              onSelected={onSelectMonth}
              value={currentDate}
              locale={locale}
            />
          );
        case ECalendarViews.Week:
          return (
            <SelectWeek
              onSelected={onSelectWeek}
              value={currentDate}
              strings={calendarStrings.selectWeek}
              locale={locale}
              timeZone={timeZone}
              firstDayOfWeek={firstDayOfWeek}
            />
          );
        case ECalendarViews.Day:
          return (
            <SelectDay
              onSelected={onSelectDay}
              value={currentDate}
              locale={locale}
              timeZone={timeZone}
            />
          );
        default:
          return (
            <SelectMonth
              onSelected={onSelectMonth}
              value={currentDate}
              locale={locale}
            />
          );
      }
    }, [
      selectedView,
      onSelectMonth,
      onSelectWeek,
      onSelectDay,
      currentDate,
      calendarStrings.selectWeek,
      locale,
      timeZone,
      firstDayOfWeek,
    ]);

    const RenderToday = React.useCallback(
      (): JSX.Element => (
        <Tooltip content={strings.today} relationship="label">
          <Button
            shape="circular"
            icon={<CalendarTodayRegular />}
            size="medium"
            onClick={() => onDayChange(new Date())}
          >
            {strings.today}
          </Button>
        </Tooltip>
      ),
      [onDayChange, strings.today],
    );

    const handleNavigation = React.useCallback(
      (offset: number): void => {
        const newDate = new Date(currentDate);
        switch (selectedView) {
          case ECalendarViews.Month:
            newDate.setMonth(newDate.getMonth() + offset);
            onMonthChange(newDate);
            break;
          case ECalendarViews.Week:
            newDate.setDate(newDate.getDate() + offset * 7);
            onWeekChange(newDate);
            break;
          case ECalendarViews.Day:
            newDate.setDate(newDate.getDate() + offset);
            onDayChange(newDate);
            break;
          default:
            break;
        }
        setCurrentDate(newDate);
      },
      [
        currentDate,
        selectedView,
        onMonthChange,
        onWeekChange,
        onDayChange,
        setCurrentDate,
      ],
    );

    return (
      <Stack
        width="calc(100% - 40px)"
        height="fit-content"
        direction="horizontal"
        justifyContent="space-between"
        alignItems="center"
        paddingLeft="20px"
        paddingRight="20px"
        paddingBottom="10px"
        paddingTop="10px"
        columnGap="10px"
        overflow="hidden"
      >
        <Stack
          direction="horizontal"
          justifyContent="flex-start"
          alignItems="center"
          columnGap="10px"
        >
          <RenderToday />
          <RenderSelectView />
          <Tooltip content={strings.previous} relationship="label">
            <Button
              size="medium"
              icon={<ArrowUp fontSize={14} />}
              onClick={() => handleNavigation(-1)}
            />
          </Tooltip>
          <Tooltip content={strings.next} relationship="label">
            <Button
              size="medium"
              icon={<ArrowDown fontSize={14} />}
              onClick={() => handleNavigation(1)}
            />
          </Tooltip>
        </Stack>
        <Stack
          direction="horizontal"
          justifyContent="flex-start"
          alignItems="center"
          columnGap="10px"
        >
          <SelectCalendarView
            onSelected={onSelectedView}
            value={selectedView}
            strings={calendarStrings.selectCalendarView}
          />
        </Stack>
      </Stack>
    );
  },
);

export default Toolbar;
