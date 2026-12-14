import { CardElement } from "adaptivecards/lib/card-elements.js";
import { CardObjectRegistry } from "adaptivecards/lib/registry.js";
import { FluentUIChoiceSetInput } from "./FluentUIChoiceSetInput";
import { FluentUIDateInput } from "./FluentUIDateInput";
import { FluentUINumberInput } from "./FluentUINumberInput";
import { FluentUITextInput } from "./FluentUITextInput";
import { FluentUITimeInput } from "./FluentUITimeInput";
import { FluentUIToggleInput } from "./FluentUIToggleInput";

export function registerFluentUIElements(registry: CardObjectRegistry<CardElement>): void {

  registry.register("Input.Text", FluentUITextInput);
  registry.register("Input.Number", FluentUINumberInput);
  registry.register("Input.Time", FluentUITimeInput);
  registry.register("Input.Date", FluentUIDateInput);
  registry.register("Input.Toggle", FluentUIToggleInput);
  registry.register("Input.ChoiceSet", FluentUIChoiceSetInput);
}
