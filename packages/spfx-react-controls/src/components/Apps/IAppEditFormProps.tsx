import { IAppItem } from "./IAppsProps";

// ---------------------------------------------------------------------------
// App edit / add form
// ---------------------------------------------------------------------------

export interface IAppEditFormProps {
  draft: IAppItem;
  onSave: (item: IAppItem) => void;
  onCancel: () => void;
}
