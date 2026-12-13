import * as React from "react";

import { format, isSameDay, isSameMonth, getDay, getISOWeek } from "date-fns";

import { mergeClasses, Button, tokens } from "@fluentui/react-components";

import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl/TypographyControl";
import { ICalendarGridProps } from "./ICalendarGridProps";
import { useCompactCalendarStyles } from "./useCompactCalendarStyles";

const getWeekNumber = (week: Date[]): number => getISOWeek(week[0]);

export const CalendarGrid: React.FunctionComponent<ICalendarGridProps> =
  React.memo((props) => {
    const {
      weeks,
      date,
      selectedDate,
      today,
      orderedShortDays,
      groupedEvents,
      weekendDays,
      firstDayOfWeek,
      highlightToday,
      withOutsideDays,
      withWeekNumbers,
      onDayClick,
      getEventColor,
      locale,
    } = props;

    const { styles } = useCompactCalendarStyles();

    const daysRef = React.useRef<
      (HTMLButtonElement | HTMLAnchorElement | null)[][]
    >([]);
    const firstDayPosition = React.useRef<{
      weekIndex: number;
      dayIndex: number;
    } | null>(null);

    // Reset first-day position each render
    firstDayPosition.current = null;

    const handleDayKeyDown = React.useCallback(
      (
        weekIndex: number,
        dayIndex: number,
        e: React.KeyboardEvent<HTMLButtonElement>,
      ) => {
        let targetWeek = weekIndex;
        let targetDay = dayIndex;

        switch (e.key) {
          case "ArrowRight":
            targetDay += 1;
            if (targetDay >= 7) {
              targetDay = 0;
              targetWeek += 1;
            }
            break;
          case "ArrowLeft":
            targetDay -= 1;
            if (targetDay < 0) {
              targetDay = 6;
              targetWeek -= 1;
            }
            break;
          case "ArrowDown":
            targetWeek += 1;
            break;
          case "ArrowUp":
            targetWeek -= 1;
            break;
          default:
            return;
        }

        e.preventDefault();
        const target = daysRef.current[targetWeek]?.[targetDay];
        if (target && target instanceof HTMLElement) {
          target.focus();
        }
      },
      [],
    );

    const weekdayHeaders = React.useMemo(
      () => (
        <Stack direction="horizontal" marginBottom={tokens.spacingVerticalXS}>
          {withWeekNumbers && <div className={styles.weekdaysCorner} />}
          {orderedShortDays.map((day, idx) => {
            const dayOfWeek = (firstDayOfWeek + idx) % 7;
            const isWeekendHeader = weekendDays.includes(dayOfWeek);
            return (
              <TypographyControl
                key={idx}
                as="span"
                fontSize={tokens.fontSizeBase200}
                fontWeight="semibold"
                color={
                  isWeekendHeader
                    ? tokens.colorPaletteRedForeground1
                    : tokens.colorNeutralForeground3
                }
                className={styles.weekday}
                style={{ textAlign: "center", width: "100%" }}
              >
                {day}
              </TypographyControl>
            );
          })}
        </Stack>
      ),
      [
        orderedShortDays,
        withWeekNumbers,
        styles.weekdaysCorner,
        styles.weekday,
      ],
    );

    const weekRows = React.useMemo(() => {
      return weeks.map((week, weekIndex) => {
        const days = week.map((dayDate, dayIndex) => {
          const outside = !isSameMonth(dayDate, date);
          const weekend = weekendDays.includes(getDay(dayDate));
          const isToday = isSameDay(dayDate, today) && highlightToday;
          const isSelected = selectedDate
            ? isSameDay(dayDate, selectedDate)
            : false;
          const dayKey = format(dayDate, "yyyy-MM-dd");
          const dayEvents = groupedEvents[dayKey] || [];
          const shouldRender = withOutsideDays || !outside;

          if (shouldRender && firstDayPosition.current === null) {
            firstDayPosition.current = { weekIndex, dayIndex };
          }

          const isFirstDay =
            firstDayPosition.current?.weekIndex === weekIndex &&
            firstDayPosition.current?.dayIndex === dayIndex;

          const indicators = dayEvents
            .slice(0, 3)
            .map((event) => (
              <div
                className={styles.dayIndicator}
                style={{ backgroundColor: getEventColor(event) }}
                key={event.id}
              />
            ));

          const dayClassName = mergeClasses(
            styles.day,
            !shouldRender && styles.dayHidden,
            outside &&
              shouldRender &&
              !isSelected &&
              !weekend &&
              styles.dayOutside,
            weekend && shouldRender && !isSelected && styles.dayWeekend,
            isToday && !isSelected && styles.dayToday,
            isSelected && styles.daySelected,
          );

          return (
            <Button
              key={dayDate.toISOString()}
              appearance="transparent"
              className={dayClassName}
              aria-label={format(dayDate, "MMMM d, yyyy", { locale })}
              aria-selected={isSelected || undefined}
              tabIndex={!shouldRender ? -1 : isFirstDay ? 0 : -1}
              onClick={shouldRender ? () => onDayClick(dayDate) : undefined}
              onKeyDown={
                shouldRender
                  ? (e) =>
                      handleDayKeyDown(
                        weekIndex,
                        dayIndex,
                        e as React.KeyboardEvent<HTMLButtonElement>,
                      )
                  : undefined
              }
              ref={(node) => {
                if (!daysRef.current[weekIndex]) {
                  daysRef.current[weekIndex] = [];
                }
                daysRef.current[weekIndex][dayIndex] = node;
              }}
            >
              {shouldRender ? dayDate.getDate() : null}
              {shouldRender && (
                <Stack
                  direction="horizontal"
                  justifyContent="center"
                  className={styles.dayIndicators}
                >
                  {indicators}
                </Stack>
              )}
            </Button>
          );
        });

        const weekNumber = getWeekNumber(week);

        return (
          <Stack direction="horizontal" key={weekIndex}>
            {withWeekNumbers && (
              <TypographyControl
                fontSize="xs"
                color={tokens.colorNeutralForeground3}
                className={styles.weekNumber}
              >
                {weekNumber}
              </TypographyControl>
            )}
            {days}
          </Stack>
        );
      });
    }, [
      weeks,
      date,
      selectedDate,
      today,
      weekendDays,
      highlightToday,
      withOutsideDays,
      withWeekNumbers,
      groupedEvents,
      getEventColor,
      onDayClick,
      handleDayKeyDown,
      styles,
      locale,
    ]);

    return (
      <Stack
        direction="vertical"
        padding={tokens.spacingVerticalS}
        className={styles.calendar}
      >
        {weekdayHeaders}
        {weekRows}
      </Stack>
    );
  });
