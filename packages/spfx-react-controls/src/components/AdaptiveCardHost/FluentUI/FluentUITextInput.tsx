/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";

import {
  Action,
  ActionProperty,
  Input as AdaptiveInput,
  BoolProperty,
  EnumProperty,
  InputTextStyle,
  NumProperty,
  StringProperty,
  Versions,
  generateUniqueId,
  property,
} from "adaptivecards";
import {
  Button,
  Input as FluentInput,
  FluentProvider,
  IdPrefixProvider,
  Textarea,
  Theme,
} from "@fluentui/react-components";
import {
  getFluentUIThemeFromHostCapability,
  hostCapabilitiesFluentUIThemeKey,
} from "./HostCapability";

import { IconButton } from "./IconButton";
import { inlineButtonRootStyle } from "./inlineButtonRootStyle";
import { internalRender } from "./internalRender";

export class FluentUITextInput extends AdaptiveInput {
  public static readonly valueProperty = new StringProperty(
    Versions.v1_0,
    "value"
  );
  public static readonly maxLengthProperty = new NumProperty(
    Versions.v1_0,
    "maxLength"
  );
  public static readonly isMultilineProperty = new BoolProperty(
    Versions.v1_0,
    "isMultiline",
    false
  );
  public static readonly placeholderProperty = new StringProperty(
    Versions.v1_0,
    "placeholder"
  );
  public static readonly styleProperty = new EnumProperty(
    Versions.v1_0,
    "style",
    InputTextStyle,
    InputTextStyle.Text
  );
  public static readonly inlineActionProperty = new ActionProperty(
    Versions.v1_0,
    "inlineAction",
    ["Action.ShowCard"]
  );
  public static readonly regexProperty = new StringProperty(
    Versions.v1_3,
    "regex",
    true
  );

  @property(FluentUITextInput.valueProperty)
  public defaultValue?: string;

  @property(FluentUITextInput.maxLengthProperty)
  public maxLength?: number;

  @property(FluentUITextInput.isMultilineProperty)
  public isMultiline: boolean = false;

  @property(FluentUITextInput.placeholderProperty)
  public placeholder?: string;

  @property(FluentUITextInput.styleProperty)
  public style: InputTextStyle = InputTextStyle.Text;

  @property(FluentUITextInput.inlineActionProperty)
  public inlineAction?: Action;

  @property(FluentUITextInput.regexProperty)
  public regex?: string;

  // Reference to the underlying HTML input (or textarea) element.
  private refControl: HTMLInputElement | HTMLTextAreaElement | null = null;
  private element: HTMLElement | undefined;
  private _value: string =  this.defaultValue || "";

  protected internalRender(): HTMLElement | undefined {
    const theme: Theme = getFluentUIThemeFromHostCapability(this.hostConfig);

    const control = (): JSX.Element => (
      <IdPrefixProvider value={generateUniqueId()}>
        <FluentProvider theme={theme}>
          {this.isMultiline ? (
            <Textarea
              resize="vertical"
              style={{ width: '100%' }}
              id={this.id}
              defaultValue={this.defaultValue}
              placeholder={this.placeholder}
              maxLength={this.maxLength}
              onChange={(_, data) => {
                this._value = data.value;
                this.valueChanged();
              }}
              onKeyDown={this.handleKeyDown}
              ref={node => {
                // For Textarea, the underlying element is the Textarea itself.
                this.refControl = node;
              }}
            />
          ) : (
            <FluentInput
              id={this.id}
              style={{ width: '100%' }}
              type={
                InputTextStyle[this.style].toLowerCase() as
                  | 'number'
                  | 'time'
                  | 'text'
                  | 'search'
                  | 'tel'
                  | 'url'
                  | 'email'
                  | 'date'
                  | 'password'
                  | 'datetime-local'
                  | 'month'
                  | 'week'
              }
              defaultValue={this.defaultValue}
              placeholder={this.placeholder}
              maxLength={this.maxLength}
              onChange={(_, data) => {
                this._value = data.value;
                this.valueChanged();
              }}
              onKeyDown={this.handleKeyDown}
              ref={node => {
                // For FluentInput, assume node.inputElement is the underlying HTMLInputElement.
                this.refControl = node ? (node as any).inputElement : null;
              }}
            />
          )}
        </FluentProvider>
      </IdPrefixProvider>
    );

    this.element = internalRender(control);
    this.element.style.width = "100%";
    return this.element;
  }

  private handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>
  ): void => {
    // When the Enter key is pressed, execute the inline action if one is defined.
    if (e.key === "Enter" && this.inlineAction) {
      this.inlineAction?.execute();
    }
  };

  protected overrideInternalRender(): HTMLElement {
    const inputControl = super.overrideInternalRender();

    if (this.inlineAction) {
      this.inputControlContainerElement.appendChild(
        this.buildInlineActionButton()
      );
    }
    return inputControl || document.createElement("div");
  }

  private buildInlineActionButton = (): HTMLElement => {
    return internalRender(
      this.inlineAction?.iconUrl
        ? this.inlineIconActionButton
        : this.buildTextOnlyInlineActionActionButton
    );
  };

  private inlineActionClickHandler = (
    e: React.MouseEvent<HTMLButtonElement>
  ): void => {
    e.stopPropagation();
    e.preventDefault();
    this.inlineAction?.execute();
  };

  private inlineIconActionButton = (): JSX.Element => {
    const theme = this.hostConfig.hostCapabilities.getCustomProperty(
      hostCapabilitiesFluentUIThemeKey
    );
    return (
      <FluentProvider theme={theme}>
      <IconButton
        ariaLabel={this.inlineAction?.title || "Inline action"}
        className={this.hostConfig.makeCssClassName(
          "ac-inlineActionButton",
          "iconOnly"
        )}
        iconProps={{ src: this.inlineAction?.iconUrl ?? "" }}
        onClick={this.inlineActionClickHandler}
        styles={inlineButtonRootStyle as React.CSSProperties}
      />
      </FluentProvider>
    );
  };

  private buildTextOnlyInlineActionActionButton = (): JSX.Element => {
    const theme = this.hostConfig.hostCapabilities.getCustomProperty(
      hostCapabilitiesFluentUIThemeKey
    );
    return (
      <IdPrefixProvider value={generateUniqueId()}>
      <FluentProvider theme={theme}>
      <Button
        appearance="primary"
        className={this.hostConfig.makeCssClassName(
          "ac-inlineActionButton",
          "textOnly"
        )}
        onClick={this.inlineActionClickHandler}
        style={inlineButtonRootStyle as React.CSSProperties}
      >
        {this.inlineAction?.title ?? ""}
      </Button>
      </FluentProvider>
      </IdPrefixProvider>
    );
  };

  public getJsonTypeName(): string {
    return "Input.Text";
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

  public getActionById(id: string): Action {
    let result = super.getActionById(id);

    if (!result && this.inlineAction) {
      result = this.inlineAction.getActionById(id);
    }

    if (!result) {
      throw new Error(`Action with id '${id}' not found.`);
    }
    return result;
  }

  public isSet(): boolean {
    return this.value ? true : false;
  }

  public isValid(): boolean {
    if (!this.value) {
      return !this.isRequired;
    }

    if (this.regex) {
      return new RegExp(this.regex, "g").test(this.value); 
    }

    return true;
  }

  public get value(): string | undefined {
    if (this._value) {     
      return this._value;
    }
    return undefined;
  }
}
