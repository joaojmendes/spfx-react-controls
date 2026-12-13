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

import { SelectMonth } from "../SelectMonth/SelectMonth";
import { Stack } from "../Stack";
import { useCompactCalendarStrings } from "../../hooks/useLocalizationStrings";

export interface ICompactCalendarToolbarProps {
  currentDate: Date;
  onDateChange: (date: Date) => void;
  todayLabel?: string;
  previousLabel?: string;
  nextLabel?: string;
}

export const CompactCalendarToolbar: React.FC<ICompactCalendarToolbarProps> =
  React.memo(
    ({ currentDate, onDateChange, todayLabel, previousLabel, nextLabel }) => {
      const strings = useCompactCalendarStrings();
      const resolvedTodayLabel = todayLabel ?? strings.today;
      const resolvedPreviousLabel = previousLabel ?? strings.previous;
      const resolvedNextLabel = nextLabel ?? strings.next;
      const ArrowDown = React.useMemo(
        () => bundleIcon(ArrowDownFilled, ArrowDownRegular),
        [],
      );
      const ArrowUp = React.useMemo(
        () => bundleIcon(ArrowUpFilled, ArrowUpRegular),
        [],
      );

      const handleToday = React.useCallback(() => {
        onDateChange(new Date());
      }, [onDateChange]);

      const handleSelectMonth = React.useCallback(
        (month: Date) => {
          onDateChange(month);
        },
        [onDateChange],
      );

      const handleNavigation = React.useCallback(
        (offset: number) => {
          const newDate = new Date(currentDate);
          newDate.setMonth(newDate.getMonth() + offset);
          onDateChange(newDate);
        },
        [currentDate, onDateChange],
      );

      return (
        <Stack
          direction="horizontal"
          justifyContent="flex-start"
          alignItems="center"
          gap="5px"
          padding="10px 5px"
          style={{ overflow: "hidden" }}
          wrap={true}
        >
          <Tooltip content={resolvedTodayLabel} relationship="label">
            <Button
              shape="circular"
              icon={<CalendarTodayRegular />}
              size="medium"
              onClick={handleToday}
              aria-label={resolvedTodayLabel}
            >
              {resolvedTodayLabel}
            </Button>
          </Tooltip>

          <SelectMonth onSelected={handleSelectMonth} value={currentDate} />

          <Tooltip content={resolvedPreviousLabel} relationship="label">
            <Button
              size="medium"
              icon={<ArrowUp fontSize={14} />}
              onClick={() => handleNavigation(-1)}
            />
          </Tooltip>
          <Tooltip content={resolvedNextLabel} relationship="label">
            <Button
              size="medium"
              icon={<ArrowDown fontSize={14} />}
              onClick={() => handleNavigation(1)}
            />
          </Tooltip>
        </Stack>
      );
    },
  );
