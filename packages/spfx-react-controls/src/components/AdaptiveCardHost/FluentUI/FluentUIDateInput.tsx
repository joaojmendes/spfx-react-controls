/* eslint-disable @typescript-eslint/no-explicit-any */

import { FluentProvider, IdPrefixProvider } from "@fluentui/react-components";
import { Input, StringProperty, Versions, property } from "adaptivecards";

import { DatePicker } from "@fluentui/react-datepicker-compat";
import { generateUniqueId } from "adaptivecards";
import { getFluentUIThemeFromHostCapability } from "./HostCapability";
import { internalRender } from "./internalRender";

export class FluentUIDateInput extends Input {
  public static readonly valueProperty = new StringProperty(
    Versions.v1_5,
    "value"
  );
  public static readonly placeholderProperty = new StringProperty(
    Versions.v1_5,
    "placeholder"
  );
  public static readonly minProperty = new StringProperty(Versions.v1_0, "min");
  public static readonly maxProperty = new StringProperty(Versions.v1_0, "max");

  @property(FluentUIDateInput.valueProperty)
  public defaultValue?: string;

  @property(FluentUIDateInput.minProperty)
  public min?: string;

  @property(FluentUIDateInput.maxProperty)
  public max?: string;

  @property(FluentUIDateInput.placeholderProperty)
  public placeholder?: string;

  private _value?: Date;
  private refControl: any;
  private element: HTMLElement | undefined;

  protected internalRender(): HTMLElement | undefined {
    const theme = getFluentUIThemeFromHostCapability(this.hostConfig);

    const control = (): JSX.Element => (
      <IdPrefixProvider value={generateUniqueId()}  >
      <FluentProvider theme={theme}>
        <DatePicker
          id={this.id}
          placeholder={this.placeholder}
          minDate={this.convertStringToDate(this.min)}
          maxDate={this.convertStringToDate(this.max)}
          onSelectDate={(date: Date | null | undefined) => {
            this._value = date ?? undefined;
            this.valueChanged();
          }}
          ref={(node) => {
            this.refControl = node;
          }}
          style={{ width: "100%" }}

        />
      </FluentProvider>
      </IdPrefixProvider>
    );

    this.element = internalRender(control);
    this.element.style.width = "100%";
    return this.element;
  }

  /**
   * Converts a string (or undefined) to a Date.
   * Returns undefined if the value is not provided or invalid.
   */
  private convertStringToDate(value: string | undefined): Date | undefined {
    if (!value) {
      return undefined;
    }
    try {
      const date = new Date(value);
      // Return undefined if the date is invalid
      return isNaN(date.getTime()) ? undefined : date;
    } catch {
      return undefined;
    }
  }

  public getJsonTypeName(): string {
    return "Input.Date";
  }

  public focus(): void {
    this.refControl?.focus();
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

    const valueAsDate = new Date(this.value);
    let result = true;

    if (this.min) {
      const minDate = new Date(this.min);
      result = result && valueAsDate >= minDate;
    }

    if (this.max) {
      const maxDate = new Date(this.max);
      result = result && valueAsDate <= maxDate;
    }

    return result;
  }

  public get value(): string | undefined {
    if (this._value) {
      const offset = this._value.getTimezoneOffset();
      const adjustedDate = new Date(this._value.getTime() - offset * 60 * 1000);
      return adjustedDate.toISOString().split("T")[0];
    }
    return undefined;
  }
}
