import type { TextControlTableCommandProps } from './ITextControlTableCommandProps';

export interface TextControlTableSplitMenuProps extends TextControlTableCommandProps {
  horizontalDisabled: boolean;
  verticalDisabled: boolean;
}
