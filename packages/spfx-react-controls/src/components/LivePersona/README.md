# LivePersona

Renders a user persona wrapper that shows a live presence hover card. In SPFx, connects to the native SharePoint LivePersona card; in other environments, renders the template content directly.

## Import

```tsx
import { LivePersona } from '@spteck/react-controls-v2';
```

## Props

### ILivePersonaProps

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| upn | string | Yes | User Principal Name (email address) |
| template | string or JSX.Element | No | Content to render as the persona trigger |
| disableHover | boolean | No | Disable the hover card (SPFx only) |

## Examples

### Basic persona with avatar

```tsx
import { Avatar } from '@fluentui/react-components';

<LivePersona
  upn="john.doe@contoso.com"
  template={
    <Avatar name="John Doe" size={32} />
  }
/>
```

### Name as link with hover card

```tsx
<LivePersona
  upn="jane.smith@contoso.com"
  template={
    <span style={{ cursor: 'pointer', color: '#0078d4', textDecoration: 'underline' }}>
      Jane Smith
    </span>
  }
/>
```

### In a people list

```tsx
{employees.map((emp) => (
  <Stack key={emp.id} horizontal verticalAlign="center" columnGap={8} padding="8px 0">
    <LivePersona
      upn={emp.email}
      template={<Avatar name={emp.displayName} size={28} />}
    />
    <span>{emp.displayName}</span>
    <span style={{ color: '#666' }}>{emp.title}</span>
  </Stack>
))}
```

### Disabled hover card (read-only display)

```tsx
<LivePersona
  upn="viewer@contoso.com"
  disableHover
  template={<Avatar name="Viewer" size={24} />}
/>
```

## Notes

- LivePersona renders the supplied template content directly.
- The upn prop must be a valid Microsoft Entra user UPN (email format).
- For a simpler user avatar with Graph photo, use UserCard instead.
