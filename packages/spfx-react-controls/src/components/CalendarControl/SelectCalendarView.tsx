/* eslint-disable @typescript-eslint/no-var-requires */
/* eslint-disable @typescript-eslint/no-floating-promises */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-empty */
import * as React from "react";

import {
  CalendarDayFilled,
  CalendarDayRegular,
  CalendarMonthFilled,
  CalendarMonthRegular,
  CalendarWorkWeekFilled,
  CalendarWorkWeekRegular,
  bundleIcon,
} from "@fluentui/react-icons";
import {
  Menu,
  MenuButton,
  MenuItemRadio,
  MenuList,
  MenuPopover,
  MenuProps,
  MenuTrigger,
} from "@fluentui/react-components";

import { ECalendarViews } from "./models/ECalendarViews";
import { ISelectCalendarViewStrings } from "./models/IStrings";
import { useCalendarStrings } from "../../hooks/useLocalizationStrings";

export interface ISelectCalendarViewProps {
  onSelected: (view: ECalendarViews) => void;
  value?: ECalendarViews;
  // New strings prop for localization
  strings?: ISelectCalendarViewStrings;
}

export const SelectCalendarView: React.FunctionComponent<
  React.PropsWithChildren<ISelectCalendarViewProps>
> = (props) => {
  const { onSelected, value, strings: propStrings } = props;
  const calendarStrings = useCalendarStrings();
  const strings = propStrings ?? calendarStrings.selectCalendarView;

  // State for selected view
  const [selectedView, setSelectedView] = React.useState<ECalendarViews>(
    value ?? ECalendarViews.Month
  );

  const [checkedValues, setCheckedValues] = React.useState<Record<string, string[]>>({
    view: [value ?? ECalendarViews.Month],
  });

  const DayView = React.useMemo(
    () => bundleIcon(CalendarDayFilled, CalendarDayRegular),
    []
  );
  const MonthView = React.useMemo(
    () => bundleIcon(CalendarMonthFilled, CalendarMonthRegular),
    []
  );
  const WeekView = React.useMemo(
    () => bundleIcon(CalendarWorkWeekFilled, CalendarWorkWeekRegular),
    []
  );

  React.useEffect(() => {
    // Synchronize selectedView with props
    if (value !== undefined) {
      setSelectedView(value);
      setCheckedValues({ view: [value] });
    }
  }, [value]);

  const [open, setOpen] = React.useState(false);
  const onOpenChange: MenuProps["onOpenChange"] = React.useCallback((_e: any, data: any) => {
    setOpen(data.open);
  }, []);

  const viewIcon = React.useCallback(() => {
    switch (selectedView) {
      case ECalendarViews.Month:
        return <MonthView />;
      case ECalendarViews.Week:
        return <WeekView />;
      case ECalendarViews.Day:
        return <DayView />;
      default:
        return <MonthView />;
    }
  }, [selectedView]);

  // Updated to use localized strings
  const getViewLabel = React.useCallback(
    (view: ECalendarViews) => {
      switch (view) {
        case ECalendarViews.Month:
          return strings.month;
        case ECalendarViews.Week:
          return strings.week;
        case ECalendarViews.Day:
          return strings.day;
        default:
          return strings.month;
      }
    },
    [strings]
  );

  const onCheckedValueChange: MenuProps["onCheckedValueChange"] = React.useCallback(
    (
      _e: unknown,
      { name, checkedItems }: { name: string; checkedItems: string[] }
    ) => {
      if (name === "view") {
        const newView = checkedItems[0] as ECalendarViews;
        setSelectedView(newView);
        setCheckedValues({ view: checkedItems });
        onSelected(newView);
      }
    },
    [onSelected]
  );

  return (
    <>
      <Menu open={open} onOpenChange={onOpenChange}>
        <MenuTrigger disableButtonEnhancement>
          <MenuButton
            shape="circular"
            icon={viewIcon()}
            style={{ minWidth: "150px" }}
          >
            {getViewLabel(selectedView)}
          </MenuButton>
        </MenuTrigger>
        <MenuPopover>
          <MenuList
            onCheckedValueChange={onCheckedValueChange}
            checkedValues={checkedValues}
          >
            <MenuItemRadio
              icon={<DayView />}
              name="view"
              value={ECalendarViews.Day}
            >
              {strings.day}
            </MenuItemRadio>
            <MenuItemRadio
              icon={<WeekView />}
              name="view"
              value={ECalendarViews.Week}
            >
              {strings.week}
            </MenuItemRadio>
            <MenuItemRadio
              icon={<MonthView />}
              name="view"
              value={ECalendarViews.Month}
            >
              {strings.month}
            </MenuItemRadio>
          </MenuList>
        </MenuPopover>
      </Menu>
    </>
  );
};
