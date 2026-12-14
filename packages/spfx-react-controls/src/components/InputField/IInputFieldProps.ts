// Interface for InputField props
export interface IInputFieldProps {
  value?: string | number; // Optional: Current value of the input
  type?: 'text' | 'number'; // Optional: Data type (defaults to 'text')
  shape?: 'circular' | 'normal'; // Optional: Shape of the input (defaults to 'normal')
  onChange?: (value: string | number) => void; // Optional: Callback function to handle input changes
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
  step?: number; // Optional: Step value for number type
  contentBefore?: JSX.Element; // Optional: Icon or element rendered before the input text (prefix)
  contentAfter?: JSX.Element; // Optional: Icon or element rendered after the input text (suffix)
}
