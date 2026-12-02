/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";

import {
  FluentProvider,
  IdPrefixProvider,
  Theme,
} from "@fluentui/react-components";
import {
  Input,
  StringProperty,
  TimeProperty,
  Versions,
  generateUniqueId,
  property,
} from "adaptivecards";

import { ClockRegular } from "@fluentui/react-icons";
import { TimePicker as FluentUITimePicker } from "@fluentui/react-timepicker-compat";
import { formatDateToTimeString } from "@fluentui/react-timepicker-compat";
import { getFluentUIThemeFromHostCapability } from "./HostCapability";
import { internalRender } from "./internalRender";

export interface ITimePickerProps {
  id: string;
  defaultTime?: Date;
  minTime?: Date;
  maxTime?: Date;
  placeholder?: string;
  theme: Theme;
  // Callback invoked when the time changes.
  onTimeChange?: (
    selectedTime: Date | undefined,
    selectedTimeText?: string
  ) => void;
}

export const TimePicker: React.FunctionComponent<ITimePickerProps> = (
  props: React.PropsWithChildren<ITimePickerProps>
) => {
  const {
    id,
    defaultTime,
    minTime,
    maxTime,
    placeholder,
    theme,
    onTimeChange,
  } = props;
  const [time, setTime] = React.useState<Date | undefined>(defaultTime);
  const [timePickerValue, setTimePickerValue] = React.useState<string>(
    defaultTime ? formatDateToTimeString(defaultTime ?? new Date()) : ""
  );

  const onTimeChangeHandler = (_ev: React.SyntheticEvent, data: any): void => {
    const newTime = data.selectedTime ?? undefined;
    const newValue = data.selectedTimeText ?? "";
    setTime(newTime);
    setTimePickerValue(newValue);
    if (onTimeChange && newTime) {
      onTimeChange(newTime, newValue);
    }
  };

  const onInputHandler = (ev: React.ChangeEvent<HTMLInputElement>): void => {
    setTimePickerValue(ev.target.value);
  };

  return (
    <IdPrefixProvider value={id}>
      <FluentProvider theme={theme}>
        <FluentUITimePicker
          style={{ width: "100%" }}
          expandIcon={<ClockRegular />}
          id={id}
          freeform
          min={minTime ? formatDateToTimeString(minTime) : undefined}
          max={maxTime ? formatDateToTimeString(maxTime) : undefined}
          placeholder={placeholder}
          value={time ? formatDateToTimeString(time) : timePickerValue}
          onTimeChange={onTimeChangeHandler}
          onInput={onInputHandler}
        />
      </FluentProvider>
    </IdPrefixProvider>
  );
};

export class FluentUITimeInput extends Input {
  // Helper: converts a time string (e.g. "13:45") to a Date using a fixed date.
  private static convertTimeStringToDate(timeString: string): Date {
    return new Date("1973-09-04T" + timeString + ":00Z");
  }

  public static readonly valueProperty = new TimeProperty(
    Versions.v1_0,
    "value"
  );
  public static readonly placeholderProperty = new StringProperty(
    Versions.v1_0,
    "placeholder"
  );
  public static readonly minProperty = new TimeProperty(Versions.v1_0, "min");
  public static readonly maxProperty = new TimeProperty(Versions.v1_0, "max");

  @property(FluentUITimeInput.valueProperty)
  public defaultValue?: string;

  @property(FluentUITimeInput.minProperty)
  public min?: string;

  @property(FluentUITimeInput.maxProperty)
  public max?: string;

  @property(FluentUITimeInput.placeholderProperty)
  public placeholder?: string;

  // Internal storage for the selected time.
  private _time?: Date;

  private element: HTMLElement | undefined;

  protected internalRender(): HTMLElement | undefined {
    const theme: Theme = getFluentUIThemeFromHostCapability(this.hostConfig);
    const defaultTime = this.defaultValue
      ? FluentUITimeInput.convertTimeStringToDate(this.defaultValue)
      : undefined;
    const minTime = this.min
      ? FluentUITimeInput.convertTimeStringToDate(this.min)
      : undefined;
    const maxTime = this.max
      ? FluentUITimeInput.convertTimeStringToDate(this.max)
      : undefined;

    const control = (): JSX.Element => (
      <TimePicker
        
        id={generateUniqueId()}
        defaultTime={defaultTime}
        minTime={minTime}
        maxTime={maxTime}
        placeholder={this.placeholder}
        theme={theme}
        onTimeChange={(selectedTime, ) => {
          this._time = selectedTime;
          this.valueChanged();
        }}
      />
    );

    this.element = internalRender(control);
    this.element.style.width = "100%";
    return this.element;
  }

  public getJsonTypeName(): string {
    return "Input.Time";
  }

  public focus(): void {
     
  }

  protected updateInputControlAriaLabelledBy(): void {
    if (this.element) {
      const joinedLabelIds = this.getAllLabelIds().join(" ");
      if (joinedLabelIds) {
        this.element.setAttribute("aria-labelledby", joinedLabelIds);
      } else {
        this.element.removeAttribute("aria-labelledby");
      }
    }
  }

  public isSet(): boolean {
    return !!this.value;
  }

  public isValid(): boolean {
    if (!this.value) {
      return !this.isRequired;
    }
    if (!this._time) {
      return false;
    }
    let result = true;
    if (this.min) {
      const minDate = FluentUITimeInput.convertTimeStringToDate(this.min);
      result = result && this._time >= minDate;
    }
    if (this.max) {
      const maxDate = FluentUITimeInput.convertTimeStringToDate(this.max);
      result = result && this._time <= maxDate;
    }
    return result;
  }

  public get value(): string | undefined {
    return this._time ? formatDateToTimeString(this._time) : undefined;
  }
}
