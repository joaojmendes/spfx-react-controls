/* eslint-disable @typescript-eslint/no-explicit-any */
import * as React from "react";

import {
  BoolProperty,
  Choice,
  Input,
  SerializableObjectCollectionProperty,
  StringProperty,
  Strings,
  ValidationEvent,
  ValidationResults,
  ValueSetProperty,
  Versions,
  generateUniqueId,
  property,
} from "adaptivecards";
import {
  Checkbox,
  Combobox,
  FluentProvider,
  IdPrefixProvider,
  Option,
  Radio,
  RadioGroup,
  Theme,
} from "@fluentui/react-components";

import { getFluentUIThemeFromHostCapability } from "./HostCapability";
import { internalRender } from "./internalRender";

export class FluentUIChoiceSetInput extends Input {
  public static readonly valueProperty = new StringProperty(
    Versions.v1_5,
    "value"
  );
  public static readonly choicesProperty =
    new SerializableObjectCollectionProperty(Versions.v1_5, "choices", Choice);
  public static readonly styleProperty = new ValueSetProperty(
    Versions.v1_5,
    "style",
    [
      { value: "compact" },
      { value: "expanded" },
      { value: "filtered", targetVersion: Versions.v1_5 },
    ],
    "compact"
  );
  public static readonly isMultiSelectProperty = new BoolProperty(
    Versions.v1_5,
    "isMultiSelect",
    false
  );
  public static readonly placeholderProperty = new StringProperty(
    Versions.v1_5,
    "placeholder"
  );
  public static readonly wrapProperty = new BoolProperty(
    Versions.v1_5,
    "wrap",
    false
  );

  @property(FluentUIChoiceSetInput.valueProperty)
  public defaultValue?: string;

  @property(FluentUIChoiceSetInput.styleProperty)
  public style?: "compact" | "expanded" | "filtered";

  public get isCompact(): boolean {
    return !this.style || this.style === "compact";
  }

  public set isCompact(value: boolean) {
    this.style = value ? undefined : "expanded";
  }

  @property(FluentUIChoiceSetInput.isMultiSelectProperty)
  public isMultiSelect: boolean = false;

  @property(FluentUIChoiceSetInput.placeholderProperty)
  public placeholder?: string;

  @property(FluentUIChoiceSetInput.wrapProperty)
  public wrap: boolean = false;

  @property(FluentUIChoiceSetInput.choicesProperty)
  public choices: Choice[] = [];

  private element: HTMLElement | undefined;
  private refControl: any; // Reference to the rendered control
  // Internal storage of selected values (as strings).
  private selectedValues: string[] = [];
  private defaultSelectedValues: string[] = [];

  private updateSelectedValues = (
    key: string,
    isMultiSelect: boolean,
    selected: boolean
  ): void => {
    if (isMultiSelect) {
      if (selected) {
        if (!this.selectedValues.includes(key)) {
          this.selectedValues.push(key);
        }
      } else {
        this.removeItemFromArray(this.selectedValues, key);
      }
    } else {
      this.selectedValues = [key];
    }
  };

  private removeItemFromArray = (arr: any[], item: any): void => {
    const index = arr.indexOf(item);
    if (index > -1) {
      arr.splice(index, 1);
    }
  };

  protected internalRender(): HTMLElement | undefined {
    const theme: Theme = getFluentUIThemeFromHostCapability(this.hostConfig);

    // Prepare options from the choices.
    const options = this.choices
      ? this.choices.map((x) => ({ key: x.value, text: x.title }))
      : [];
    // Initialize default selected values if defaultValue exists.
    if (this.defaultValue) {
      this.defaultSelectedValues = this.defaultValue.split(
        this.hostConfig.choiceSetInputValueSeparator
      );
     
      this.selectedValues = [...this.defaultSelectedValues];
    }

    // Define a controlled ComboBox component using React state.
    const ComboBoxControl: React.FC = () => {
      // Capture the current selected values into state.
      const [selected, setSelected] = React.useState<string[]>(
        this.selectedValues
      );

      // When this.selectedValues changes externally, update local state.
      React.useEffect(() => {
        setSelected(this.selectedValues);
      }, [
        this.selectedValues.join(this.hostConfig.choiceSetInputValueSeparator),
      ]);

      return (
        <Combobox
          style={{ width: "100%" }}
          placeholder={this.placeholder}
          multiselect={this.isMultiSelect}
          // For single-select, control via the `value` prop.
          value={
            !this.isMultiSelect
              ? options.find((value) => selected[0] === value.key)?.text
              : selected
                  .map(
                    (key) => options.find((option) => option.key === key)?.text
                  )
                  .join(this.hostConfig.choiceSetInputValueSeparator)
          }
          // For multi-select, use the `selectedOptions` prop.
          selectedOptions={this.isMultiSelect ? selected : [selected[0]]}
          autoComplete={this.style === "filtered" ? "on" : "off"}
          onOptionSelect={(_, data) => {
            if (this.isMultiSelect) {
              setSelected(data.selectedOptions);
              this.selectedValues = data.selectedOptions;
            } else {
              const newVal = data.optionValue ?? "";
              setSelected([newVal]);
              this.selectedValues = [newVal];
            }
            this.valueChanged();
          }}
          ref={(node) => {
            this.refControl = node;
          }}
        >
          {options.map((option) => (
            <Option key={option.key} value={option.key}>
              {option.text ?? ""}
            </Option>
          ))}
        </Combobox>
      );
    };

    const control = (): JSX.Element => (
      <>
        {/* Expanded style for single select: using RadioGroup */}
        {!this.isMultiSelect && this.style === "expanded" && (
          <IdPrefixProvider value={generateUniqueId()}>
            <FluentProvider theme={theme}>
              <RadioGroup
                defaultValue={this.defaultValue}
                onChange={(_, data) => {
                  this.updateSelectedValues(
                    data.value,
                    this.isMultiSelect,
                    true
                  );
                  this.valueChanged();
                }}
                ref={(node) => {
                  this.refControl = node;
                }}
              >
                {this.choices.map((x, index) => (
                  <Radio
                    key={x.value}
                    value={x.value}
                    label={x.title}
                    style={{
                      marginTop:
                        index > 0 ? this.hostConfig.spacing.default : 0,
                    }}
                  />
                ))}
              </RadioGroup>
            </FluentProvider>
          </IdPrefixProvider>
        )}

        {/* Expanded style for multi-select: using a flex container of Checkboxes */}
        {this.isMultiSelect && this.style === "expanded" && (
          <div
            style={{ display: "flex", gap: this.hostConfig.spacing.default }}
          >
            {this.choices.map((x, index) => {
              const defaultChecked =
                this.defaultSelectedValues.indexOf(x.value ?? "") > -1;
              return (
                <IdPrefixProvider key={x.value} value={generateUniqueId()}>
                  <FluentProvider theme={theme}>
                    <Checkbox
                      label={x.title}
                      defaultChecked={defaultChecked}
                      onChange={(_ev, checked) => {
                        this.updateSelectedValues(
                          x.value ?? "",
                          this.isMultiSelect,
                          !!checked
                        );
                        this.valueChanged();
                      }}
                      ref={(node) => {
                        if (index === 0) this.refControl = node;
                      }}
                    />
                  </FluentProvider>
                </IdPrefixProvider>
              );
            })}
          </div>
        )}

        {/* Compact or filtered style: using a controlled ComboBox */}
        {(this.style === "compact" || this.style === "filtered") && (
          <IdPrefixProvider value={generateUniqueId()}>
            <FluentProvider theme={theme}>
              <ComboBoxControl />
            </FluentProvider>
          </IdPrefixProvider>
        )}
      </>
    );

    this.element = internalRender(control);
    this.element.style.width = "100%";
    return this.element;
  }

  public getJsonTypeName(): string {
    return "Input.ChoiceSet";
  }

  public focus(): void {
    if (this.refControl && this.refControl.focus) {
      this.refControl.focus();
    }
  }

  public internalValidateProperties(context: ValidationResults): void {
    super.internalValidateProperties(context);

    if (this.choices.length === 0) {
      context.addFailure(
        this,
        ValidationEvent.CollectionCantBeEmpty,
        Strings.errors.choiceSetMustHaveAtLeastOneChoice()
      );
    }

    for (const choice of this.choices) {
      if (!choice.title || !choice.value) {
        context.addFailure(
          this,
          ValidationEvent.PropertyCantBeNull,
          Strings.errors.choiceSetChoicesMustHaveTitleAndValue()
        );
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
    return true;
  }

  public get value(): string | undefined {
    if (this.selectedValues) {
      return this.selectedValues.join(
        this.hostConfig.choiceSetInputValueSeparator
      );
    }
    return undefined;
  }
}
