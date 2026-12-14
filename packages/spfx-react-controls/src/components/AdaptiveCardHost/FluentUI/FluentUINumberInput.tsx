/* eslint-disable @typescript-eslint/no-explicit-any */

import { FluentProvider, IdPrefixProvider, SpinButton } from "@fluentui/react-components";
import {
  Input,
  NumProperty,
  StringProperty,
  Versions,
  generateUniqueId,
  property,
} from "adaptivecards";

import { getFluentUIThemeFromHostCapability } from "./HostCapability";
import { internalRender } from "./internalRender";

export class FluentUINumberInput extends Input {
  public static readonly valueProperty = new NumProperty(
    Versions.v1_5,
    "value"
  );
  public static readonly placeholderProperty = new StringProperty(
    Versions.v1_5,
    "placeholder"
  );
  public static readonly minProperty = new NumProperty(Versions.v1_0, "min");
  public static readonly maxProperty = new NumProperty(Versions.v1_0, "max");

  @property(FluentUINumberInput.valueProperty)
  public defaultValue?: number;

  @property(FluentUINumberInput.minProperty)
  public min?: number;

  @property(FluentUINumberInput.maxProperty)
  public max?: number;

  @property(FluentUINumberInput.placeholderProperty)
  public placeholder?: string;

  // Store a reference to the SpinButton control.
  private refControl: any | null = null;
  private element: HTMLElement | undefined;

  protected internalRender(): HTMLElement | undefined {
    const theme = getFluentUIThemeFromHostCapability(this.hostConfig);

    const control = (): JSX.Element => (
      <IdPrefixProvider value={generateUniqueId()}>
        <FluentProvider theme={theme}>
          <SpinButton
            style={{width: 'calc(100% - 10px)'}}
            id={this.id}
            // Convert defaultValue to string or provide an empty string if undefined.
            defaultValue={
              this.defaultValue !== undefined ? this.defaultValue : undefined
            }
            placeholder={this.placeholder}
            min={this.min}
            max={this.max}
            onChange={() => {
              // Notify that the value has changed.
              this.valueChanged();
            }}
            ref={(node) => {
              this.refControl = node;
            }}
          />
        </FluentProvider>
      </IdPrefixProvider>
    );

    this.element = internalRender(control);
    this.element.style.width = "100%";
    return this.element;
  }

  public getJsonTypeName(): string {
    return "Input.Number";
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
    const value = this.value;
    return value !== undefined && !isNaN(value);
  }

  public isValid(): boolean {
    const value = this.value;
    if (value === undefined) {
      return !this.isRequired;
    }
    let result = true;
    if (this.min !== undefined) {
      result = result && value >= this.min;
    }
    if (this.max !== undefined) {
      result = result && value <= this.max;
    }
    return result;
  }

  public get value(): number | undefined {
    return this.refControl ? Number(this.refControl.value) : undefined;
  }
}
