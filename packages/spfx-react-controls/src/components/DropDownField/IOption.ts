// Option interface definition
export interface IOption {
    value: string; // Unique identifier for the option
    text?: string; // Optional display text for the option
    disabled?: boolean; // Sets the option to a disabled state
    icon?: React.ReactNode; // Optional icon displayed before the option text
    /** @deprecated Use `icon` instead */
    checkIcon?: React.ReactNode; // Deprecated: use `icon` for display icons
    as?: "div"; // The HTML tag to render the option (e.g., "div")
    onRender?: () => React.ReactNode; // Optional: Custom render function for the option content
  }
  