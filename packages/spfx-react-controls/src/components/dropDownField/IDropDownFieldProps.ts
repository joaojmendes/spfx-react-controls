import { IOption } from './IOption';

// Interface for DropdownField props
export interface IDropdownFieldProps {
    options: IOption[]; // Required: Array of options for the dropdown
    onChange?: (selectedValue: string) => void; // Optional: Callback function to handle selection changes
    renderItem?: (item: IOption) => JSX.Element; // Required: Function to render each item in the dropdown
    validate?: (value: string) => string; // Optional: Function for validating the selected value
    label?: string | JSX.Element; // Optional: Label for the dropdown field
    placeholder?: string; // Optional: Placeholder text for the dropdown
    defaultValue?: string; // Optional: Default selected value (matched against option.value)
    value?: string; // Optional: Controlled selected value (matched against option.value)
    message?: string; // Optional: Custom message to display below the dropdown
    messageType?: "error" | "info" | "warning"; // Optional: Type of message to display
    required?: boolean; // Optional: Marks the field as required
    size?: "small" | "medium" | "large"; // Optional: Size of the Field's label
    hint?: string; // Optional: Additional hint text below the field
    open?: boolean; // Optional: Controlled open state of the dropdown
    onOpenChange?: (event: React.SyntheticEvent | Event, data: { open: boolean }) => void; // Optional: Callback when the dropdown open state changes
    showSelectedIcon?: boolean; // Optional: Show the selected option's icon inside the dropdown button
    listMaxHeight?: number; // Optional: Maximum height (px) of the dropdown list — makes it scrollable
    disabled?: boolean; // Optional: Disables the dropdown field
    className?: string; // Optional: Custom CSS class for the dropdown field
    style?: React.CSSProperties; // Optional: Inline styles for the dropdown field
}
  
  