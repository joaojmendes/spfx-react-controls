import type { IItemPickerOption } from "../ItemPicker/IItemPickerOption";
import type { IPeopleSearchPageItem } from "./IPeopleSearchPage";

/**
 * A selectable person.
 *
 * Extends {@link IItemPickerOption} so it can be handed straight to the
 * `ItemPicker` without any adaptation, while keeping the stable Microsoft Graph
 * object identifier and the person metadata the host may need after selection.
 */
export interface IPeoplePickerOption
  extends IItemPickerOption,
    IPeopleSearchPageItem {}
