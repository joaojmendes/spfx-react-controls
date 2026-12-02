import { IControlItem } from './IControlItem';

export interface ICustomControlBarProps {
  items: IControlItem[];
  selectedItemId: string | undefined;
  onSelectedItem: (itemId: string) => void;
  renderControl: (item: IControlItem, isSelected: boolean, onClick: () => void) => JSX.Element;
}
