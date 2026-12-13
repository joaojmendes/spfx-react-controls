import * as React from "react";

import { Body2, mergeClasses, tokens } from "@fluentui/react-components";

import { Card } from "../Card";
import { IEvent } from "./models/IEvents";
import { RenderEventToDayOfMonth } from "./RenderEventToDayOfMonth";
import { Stack as Stack } from "../Stack";
import { isSameDay } from "date-fns";
import { format } from "date-fns";
import type { Locale } from "date-fns";
import { useCalendarStyles } from "./hooks/useCalendarStyles";

export interface IDayProps {
  day: number;
  date: Date;
  currentMonth: boolean;
  events: IEvent[];
  columnHeight: number;
  onDayClick?: (date: Date) => void;
  locale: Locale;
  timeZone: string;
}

export const Day: React.FunctionComponent<IDayProps> = (
  props: React.PropsWithChildren<IDayProps>,
) => {
  const {
    day,
    currentMonth,
    events,
    date,
    columnHeight,
    onDayClick,
    locale,
    timeZone,
  } = props;
  const { styles } = useCalendarStyles();
  const currentDate = new Date();
  const [isEventHovered, setIsEventHovered] = React.useState(false);
  const isWeekend = date.getDay() === 0 || date.getDay() === 6;
  const isCurrentDayAndMonth = React.useMemo(() => {
    return isSameDay(date, currentDate);
  }, [date, currentDate]);

  const renderCurrentDayLabel = React.useMemo(() => {
    return (
      <Stack
        direction="horizontal"
        justifyContent="flex-start"
        alignItems="center"
        paddingLeft={"m"}
        paddingRight={"m"}
      >
        <Body2
          className={styles.currentDayLabel}
          style={{
            color: isWeekend
              ? `${tokens.colorPaletteRedForeground1} !important`
              : "",
          }}
        >
          {day} {format(currentDate, "MMM", { locale })}
        </Body2>
      </Stack>
    );
  }, [day, isWeekend, currentDate, locale, styles.currentDayLabel]);

  const handleCardHoverChange = React.useCallback(
    (isHovered: boolean): void => {
      setIsEventHovered(isHovered);
    },
    [],
  );

  return (
    <>
      <Card
        onClick={onDayClick ? () => onDayClick(date) : undefined}
        className={mergeClasses(
          styles.cardDay,
          currentMonth ? "" : styles.otherMonthDay,
          isCurrentDayAndMonth ? styles.currentDay : "",
          !isEventHovered ? styles.cardDayOnHover : "",
        )}
        cardHeader={
          isCurrentDayAndMonth ? (
            renderCurrentDayLabel
          ) : (
            <Stack direction="horizontal" paddingLeft={"m"} paddingRight={"m"}>
              <Body2
                style={{
                  color: isWeekend
                    ? `${tokens.colorPaletteRedForeground1} !important`
                    : "",
                }}
              >
                {day}
              </Body2>
            </Stack>
          )
        }
        paddingTop="m"
        paddingBottom="m"
        paddingLeft="0px"
        paddingRight="0px"
        cardBody={
          <RenderEventToDayOfMonth
            events={events}
            date={date}
            onCardHoverChange={handleCardHoverChange}
            columnHeight={columnHeight - 60}
            locale={locale}
            timeZone={timeZone}
          />
        }
      />
    </>
  );
};
