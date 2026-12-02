import type { IItemPickerOption } from "../ItemPicker/IItemPickerOption";
import type { ITeamChannelPickerPageItem } from "./ITeamChannelPickerPage";

/** A selectable Microsoft Teams channel. */
export interface ITeamChannelPickerOption
  extends IItemPickerOption,
    ITeamChannelPickerPageItem {}

