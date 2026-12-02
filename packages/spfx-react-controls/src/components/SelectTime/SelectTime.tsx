import * as React from 'react';

import {
  ClockRegular,
  ClockFilled,
  bundleIcon,
} from '@fluentui/react-icons';
import {
  Menu,
  MenuButton,
  MenuList,
  MenuPopover,
  MenuProps,
  MenuTrigger,
  type MenuCheckedValueChangeData,
} from '@fluentui/react-components';

import { useSelectTimeStyles } from './useSelectTimeStyles';
import { ISelectTimeProps } from './ISelectTimeProps';
import { OptionTime, TIME_RADIO_GROUP, timeKey, formatTime } from './OptionTime';
import { useSelectControlsStrings } from '../../hooks/useLocalizationStrings';

 

/** Round the current time UP to the nearest increment. */
const roundToIncrement = (increment: number, anchor?: Date): Date => {
  const now = anchor ? new Date(anchor) : new Date();
  const totalMinutes = now.getHours() * 60 + now.getMinutes();
  const rounded = Math.ceil(totalMinutes / increment) * increment;
  const d = new Date(now);
  d.setHours(Math.floor(rounded / 60), rounded % 60, 0, 0);
  return d;
};

export const SelectTime: React.FunctionComponent<ISelectTimeProps> = React.memo(
  (props: React.PropsWithChildren<ISelectTimeProps>) => {
    const {
      onSelected,
      value,
      placeholder,
      hourCycle,
      showSeconds = false,
      startHour,
      endHour,
      increment = 30,
      dateAnchor,
    } = props;

    const styles = useSelectTimeStyles();
    const strings = useSelectControlsStrings();
    const resolvedPlaceholder = placeholder ?? strings.selectTimePlaceholder;

    // Default to current time rounded to nearest increment
    const defaultTime = React.useMemo(
      () => roundToIncrement(increment, dateAnchor),
      [increment, dateAnchor]
    );

    const initialTime = value ?? defaultTime;

    const [selectedTime, setSelectedTime] = React.useState<Date | null>(initialTime);

    const [selectedLabel, setSelectedLabel] = React.useState<string>(() => {
      return formatTime(initialTime, hourCycle, showSeconds);
    });

    const [open, setOpen] = React.useState(false);

    // Sync with external controlled value
    React.useEffect(() => {
      if (value) {
        setSelectedTime(value);
        setSelectedLabel(formatTime(value, hourCycle, showSeconds));
      }
    }, [value, hourCycle, showSeconds]);

    const onOpenChange: MenuProps['onOpenChange'] = React.useCallback(
      (_e: unknown, data: { open: boolean | ((prevState: boolean) => boolean) }) => {
        setOpen(data.open);
      },
      []
    );

    const ClockIcon = React.useMemo(
      () => bundleIcon(ClockFilled, ClockRegular),
      []
    );

    // Checked values for MenuItemRadio
    const checkedValues = React.useMemo(() => {
      if (!selectedTime) return { [TIME_RADIO_GROUP]: [] as string[] };
      return { [TIME_RADIO_GROUP]: [timeKey(selectedTime)] };
    }, [selectedTime]);

    const onTimeSelect = React.useCallback(
      (time: Date, timeText: string) => {
        setSelectedTime(time);
        setSelectedLabel(timeText);
        onSelected(time);
        setOpen(false);
      },
      [onSelected]
    );

    const onCheckedValueChange = React.useCallback(
      (_e: unknown, _data: MenuCheckedValueChangeData) => {
        // Selection is handled by onTimeSelect via onClick
      },
      []
    );

    return (
      <Menu open={open} onOpenChange={onOpenChange} checkedValues={checkedValues} onCheckedValueChange={onCheckedValueChange}>
        <MenuTrigger disableButtonEnhancement>
          <MenuButton
            shape="circular"
            icon={<ClockIcon />}
            className={styles.menuButton}
            aria-label={`${strings.selectTime}: ${selectedLabel || resolvedPlaceholder}`}
          >
            {selectedLabel || resolvedPlaceholder}
          </MenuButton>
        </MenuTrigger>
        <MenuPopover className={styles.popover}>
          <MenuList>
            <OptionTime
              value={selectedTime}
              onTimeSelect={onTimeSelect}
              hourCycle={hourCycle}
              showSeconds={showSeconds}
              startHour={startHour}
              endHour={endHour}
              increment={increment}
              dateAnchor={dateAnchor}
            />
          </MenuList>
        </MenuPopover>
      </Menu>
    );
  }
);
