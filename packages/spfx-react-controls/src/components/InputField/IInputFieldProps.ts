// Interface for InputField props
export interface IInputFieldProps {
  value?: string | number; // Optional: Current value of the input
  type?: 'text' | 'number'; // Optional: Data type (defaults to 'text')
  shape?: 'circular' | 'normal'; // Optional: Shape of the input (defaults to 'normal')
  onChange?: (value: string | number) => void; // Optional: Callback function to handle input changes
  /**
   * Optional: Called with the raw value on every change, even when the
   * current value fails `validate`/`required` checks. Use it when the
   * consumer must track invalid intermediate input (dirty-state tracking,
   * live previews, external validation state). `onChange` keeps its
   * existing behavior of firing only for valid values.
   */
  onChangeRaw?: (value: string) => void;
  validate?: (value: string | number) => string; // Optional: Custom validation function returning error message or empty string
  label?: string | JSX.Element; // Optional: Label for the input field
  placeholder?: string; // Optional: Placeholder text for the input
  message?: string; // Optional: Custom message to display below the input
  messageType?: 'error' | 'info' | 'warning'; // Optional: Type of message to display
  required?: boolean; // Optional: Marks the field as required
  size?: 'small' | 'medium' | 'large'; // Optional: Size of the Field's label
  hint?: string; // Optional: Additional hint text below the field
  disabled?: boolean; // Optional: Disables the input
  readOnly?: boolean; // Optional: Makes the input read-only
  min?: number; // Optional: Minimum value for number type
  max?: number; // Optional: Maximum value for number type
  /** Optional: Maximum number of characters the input accepts (native maxLength). */
  maxLength?: number;
  step?: number; // Optional: Step value for number type
  contentBefore?: JSX.Element; // Optional: Icon or element rendered before the input text (prefix)
  contentAfter?: JSX.Element; // Optional: Icon or element rendered after the input text (suffix)
}
