import type { IItemPickerOption } from "../ItemPicker/IItemPickerOption";
import type { ITeamPickerPageItem } from "./ITeamPickerPage";

/**
 * A selectable Microsoft Teams team.
 *
 * Extends {@link IItemPickerOption} while keeping the Graph team metadata the
 * host may need after selection.
 */
export interface ITeamPickerOption
  extends IItemPickerOption,
    ITeamPickerPageItem {}

