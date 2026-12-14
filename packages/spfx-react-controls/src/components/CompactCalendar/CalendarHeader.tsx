import * as React from "react";

import { format } from "date-fns";
import { Button, tokens } from "@fluentui/react-components";
import { ChevronRight20Regular } from "@fluentui/react-icons";

import { Stack } from "../Stack";
import { TypographyControl } from "../TypographyControl/TypographyControl";
import { ICalendarHeaderProps } from "./ICalendarHeaderProps";
import { useCompactCalendarStyles } from "./useCompactCalendarStyles";

export const CalendarHeader: React.FunctionComponent<ICalendarHeaderProps> =
  React.memo((props) => {
    const { date, renderHeader, onYearClick, locale } = props;
    const { styles } = useCompactCalendarStyles();

    const headerLabel = format(date, "MMMM yyyy", { locale });

    const defaultHeader = React.useMemo(
      () => (
        <>
          <Button
            appearance="subtle"
            className={styles.headerBackButton}
            onClick={onYearClick}
            icon={
              <ChevronRight20Regular style={{ transform: "rotate(90deg)" }} />
            }
          >
            {format(date, "yyyy")}
          </Button>
          <TypographyControl fontWeight="bold" className={styles.headerLabel}>
            {headerLabel}
          </TypographyControl>
        </>
      ),
      [date, onYearClick, styles],
    );

    const content = React.useMemo(() => {
      return typeof renderHeader === "function"
        ? renderHeader({ date, defaultHeader })
        : defaultHeader;
    }, [renderHeader, date, defaultHeader]);

    return (
      <Stack
        direction="horizontal"
        alignItems="center"
        justifyContent="space-between"
        padding={tokens.spacingVerticalS}
        className={styles.header}
      >
        {content}
      </Stack>
    );
  });
