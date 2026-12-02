import { IAppItem } from "./IAppsProps";


export interface IAppsSettingsDialogProps {
  isOpen: boolean;
  userItems: IAppItem[];
  fixedItems: IAppItem[];
  onDismiss: () => void;
  onItemAdd?: (item: IAppItem) => void;
  onItemEdit?: (item: IAppItem) => void;
  onItemDelete?: (id: string) => void;
  onItemsReorder?: (items: IAppItem[]) => void;
}
