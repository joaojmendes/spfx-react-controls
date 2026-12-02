import { IAppItem } from "./IAppsProps";
import { useAppsStyles } from "./useAppsStyles";

// ---------------------------------------------------------------------------
// System (non-draggable) row inside the settings dialog
// ---------------------------------------------------------------------------
export interface ISystemDialogRowProps {
  item: IAppItem;
  styles: ReturnType<typeof useAppsStyles>;
}
