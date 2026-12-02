/** Validation type determines which characters are accepted */
export type OTPValidationType = 'numeric' | 'alpha' | 'alphanumeric' | 'none';

export interface IOTPFieldProps {
  /** Number of OTP input slots */
  length: number;
  /** Current OTP value (controlled) */
  value?: string;
  /** Default OTP value (uncontrolled) */
  defaultValue?: string;
  /** Called when the OTP value changes */
  onChange?: (value: string) => void;
  /** Called when all slots are filled */
  onComplete?: (value: string) => void;
  /** Validation type — restricts accepted characters (default 'numeric') */
  validationType?: OTPValidationType;
  /** Custom sanitize function when validationType is 'none' */
  sanitizeValue?: (value: string) => string;
  /** Whether to mask entered characters like a password (default false) */
  mask?: boolean;
  /** Autocomplete attribute for the first input (default 'one-time-code') */
  autoComplete?: string;
  /** Whether the field is disabled */
  disabled?: boolean;
  /** Whether the field is read-only */
  readOnly?: boolean;
  /** Label displayed above the field */
  label?: string;
  /** Validation message displayed below the field */
  message?: string;
  /** Validation message type */
  messageType?: 'error' | 'info' | 'warning' | 'success';
  /** Whether the field is required */
  required?: boolean;
  /** Size of each input slot (default 'medium') */
  size?: 'small' | 'medium' | 'large';
  /** Gap between input slots in px (default 8) */
  gap?: number;
  /** Separator rendered between groups (e.g. after 3 of 6 digits) */
  separatorAfter?: number[];
  /** Character or element used as separator (default '–') */
  separator?: React.ReactNode;
  /** Placeholder character for empty slots (default '') */
  placeholder?: string;
  /** Additional CSS class for the root element */
  className?: string;
  /** Inline style overrides for the root element */
  style?: React.CSSProperties;
}
