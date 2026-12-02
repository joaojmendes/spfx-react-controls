export const otpFieldBasicCode = `import { OTPField } from '@spteck/spfx-react-controls';

const [otp, setOtp] = useState('');

<OTPField
  length={6}
  value={otp}
  onChange={setOtp}
  onComplete={(code) => void('Complete:', code)}
  label="Verification Code"
/>`;

export const otpFieldSizesCode = `import { OTPField } from '@spteck/spfx-react-controls';

<OTPField length={4} size="small" label="Small" />
<OTPField length={4} size="medium" label="Medium" />
<OTPField length={4} size="large" label="Large" />`;

export const otpFieldSeparatorCode = `import { OTPField } from '@spteck/spfx-react-controls';

<OTPField
  length={6}
  separatorAfter={[2]}
  separator="–"
  label="Phone Code"
/>`;

export const otpFieldMaskCode = `import { OTPField } from '@spteck/spfx-react-controls';

<OTPField
  length={6}
  mask
  label="Secure PIN"
/>`;

export const otpFieldValidationCode = `import { OTPField } from '@spteck/spfx-react-controls';

{/* Numeric (default) */}
<OTPField length={6} validationType="numeric" label="Numeric Only" />

{/* Alpha */}
<OTPField length={4} validationType="alpha" label="Letters Only" />

{/* Alphanumeric */}
<OTPField length={6} validationType="alphanumeric" label="Alphanumeric" />`;

export const otpFieldStatesCode = `import { OTPField } from '@spteck/spfx-react-controls';

<OTPField
  length={6}
  message="Code expired. Request a new one."
  messageType="error"
  label="Error State"
/>

<OTPField
  length={6}
  message="Code verified!"
  messageType="success"
  label="Success State"
/>

<OTPField length={6} disabled label="Disabled" />
<OTPField length={6} readOnly defaultValue="123456" label="Read-only" />`;
