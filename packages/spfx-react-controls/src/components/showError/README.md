# ShowError

Displays an error message in a centered card with an error icon and an optional title. Suitable for API errors, permission issues, and component-level failures.

## Import

```tsx
import { ShowError } from '@spteck/spfx-react-controls';
import type { IErrorDisplayProps } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/show-error`.

## Props

### `IErrorDisplayProps`

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `message` | `string` | Yes | — | Error message to display |
| `title` | `string` | No | — | Error title shown above the message. No title text is shown when omitted |

## Examples

### Basic error display

```tsx
<ShowError message="Failed to load employee data. Please try again." />
```

### Error with title

```tsx
<ShowError
  title="Access denied"
  message="You do not have permission to view the Finance site. Contact your SharePoint administrator."
/>
```

### In a data loading pattern

```tsx
import { RenderSpinner, ShowError } from '@spteck/spfx-react-controls';

function EmployeeList({ isLoading, error, employees }: {
  isLoading: boolean;
  error?: Error;
  employees: { id: string; displayName: string }[];
}) {
  if (isLoading) return <RenderSpinner size="large" />;
  if (error) return <ShowError title="Error" message={error.message} />;

  return (
    <ul>
      {employees.map((employee) => (
        <li key={employee.id}>{employee.displayName}</li>
      ))}
    </ul>
  );
}
```

## Notes

- ShowError renders a Fluent UI `Card` (max width 500px, minimum height 200px, centered with auto margins) containing a pulsing red error icon, a `Title3` title, and a `Body1` message.
- The card has `role="alert"` and `aria-live="assertive"`, so screen readers announce the error.
- For success and info messages, or a compact inline error banner, use [ShowMessage](../showMessage/README.md) instead.
