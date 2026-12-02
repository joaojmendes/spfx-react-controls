import { IAppItem } from "./IAppsProps";
import { useAppsStyles } from "./useAppsStyles";

// ---------------------------------------------------------------------------
// Single sortable row inside the settings dialog
// ---------------------------------------------------------------------------
export interface ISortableDialogRowProps {
  item: IAppItem;
  onRemove: (id: string) => void;
  onEdit: (id: string) => void;
  styles: ReturnType<typeof useAppsStyles>;
}
