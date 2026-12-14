/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";

import {
  BoolProperty,
  Input,
  SerializableObject,
  StringProperty,
  Versions,
  generateUniqueId,
  property,
} from "adaptivecards";
import { FluentProvider, IdPrefixProvider, Switch, Theme } from "@fluentui/react-components";

import { getFluentUIThemeFromHostCapability } from "./HostCapability";
import { internalRender } from "./internalRender";

export class FluentUIToggleInput extends Input {
  public static readonly valueProperty = new StringProperty(
    Versions.v1_5,
    "value"
  );
  public static readonly titleProperty = new StringProperty(
    Versions.v1_5,
    "title"
  );
  public static readonly valueOnProperty = new StringProperty(
    Versions.v1_5,
    "valueOn",
    true,
    undefined,
    "true",
    (_sender: SerializableObject) => {
      return "true";
    }
  );
  public static readonly valueOffProperty = new StringProperty(
    Versions.v1_5,
    "valueOff",
    true,
    undefined,
    "false",
    (_sender: SerializableObject) => {
      return "false";
    }
  );
  public static readonly wrapProperty = new BoolProperty(
    Versions.v1_2,
    "wrap",
    false
  );

  @property(FluentUIToggleInput.valueProperty)
  public defaultValue?: string;

  @property(FluentUIToggleInput.titleProperty)
  public title?: string;

  @property(FluentUIToggleInput.valueOnProperty)
  public valueOn: string = "true";

  @property(FluentUIToggleInput.valueOffProperty)
  public valueOff: string = "false";

  @property(FluentUIToggleInput.wrapProperty)
  public wrap: boolean = false;

  private _value?: boolean;
  // Reference to the underlying Switch control.
  private refControl: any | null = null;
  private element: HTMLElement | undefined;

  protected internalRender(): HTMLElement | undefined {
    const theme: Theme = getFluentUIThemeFromHostCapability(this.hostConfig);

    const control = (): JSX.Element => (
       <IdPrefixProvider value={generateUniqueId()}>
      <FluentProvider theme={theme} style={{ backgroundColor: "transparent" }}>
        <Switch
          id={this.id}
          label={this.title}
          onChange={(
            _ev: React.ChangeEvent<HTMLInputElement>,
            data: { checked: boolean }
          ) => {
            this._value = data.checked;
            this.valueChanged();
          }}
          defaultChecked={this.defaultValue === this.valueOn}
          style={ { marginBottom: 0, marginTop: 0  }}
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

  protected get isNullable(): boolean {
    return false;
  }

  public getJsonTypeName(): string {
    return "Input.Toggle";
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
    if (this.isRequired) {
      return this.value === this.valueOn;
    }
    return this.value ? true : false;
  }

  public get value(): string | undefined {
    if (this._value !== null && this._value !== undefined) {
      return this._value ? this.valueOn : this.valueOff;
    } else {
      return this.isRequired ? undefined : this.valueOff;
    }
  }
}
