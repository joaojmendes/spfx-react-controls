# AdaptiveCardHost

Renders Microsoft Adaptive Cards with Fluent UI 9 styling, theme support, and action handling. Supports SharePoint, Teams, and custom host configurations.

## Import

```tsx
import { AdaptiveCardHost } from '@spteck/react-controls-v2';
```

## Props

### IAdaptiveCardHostProps

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| card | object | Yes | — | Adaptive Card JSON payload |
| hostConfig | object | No | — | Custom Adaptive Card host configuration |
| theme | AdaptiveCardHostThemeType | No | "SharePoint" | Visual theme preset |
| onAction | (action: any) => void | No | — | Handler for card action buttons |
| style | React.CSSProperties | No | — | Custom container styles |
| className | string | No | — | Additional CSS class |

### AdaptiveCardHostThemeType

```tsx
type AdaptiveCardHostThemeType = "SharePoint" | "Teams" | "TeamsLight" | "TeamsDark";
```

## Examples

### Basic Adaptive Card

```tsx
const card = {
  type: 'AdaptiveCard',
  version: '1.5',
  body: [
    { type: 'TextBlock', text: 'Hello from Adaptive Cards!', size: 'Large', weight: 'Bolder' },
    { type: 'TextBlock', text: 'Rendered with Fluent UI theming.', wrap: true },
  ],
};

<AdaptiveCardHost card={card} />
```

### Card with input and submit action

```tsx
const formCard = {
  type: 'AdaptiveCard',
  version: '1.5',
  body: [
    { type: 'TextBlock', text: 'Leave a comment', weight: 'Bolder' },
    {
      type: 'Input.Text',
      id: 'comment',
      placeholder: 'Type your comment...',
      isMultiline: true,
    },
  ],
  actions: [
    { type: 'Action.Submit', title: 'Submit', data: { action: 'comment' } },
  ],
};

<AdaptiveCardHost
  card={formCard}
  onAction={(action) => {
    if (action.type === 'Action.Submit') {
      submitComment(action.data);
    }
  }}
/>
```

### Teams theme

```tsx
<AdaptiveCardHost
  card={card}
  theme="TeamsLight"
  style={{ maxWidth: 400, borderRadius: 8 }}
/>
```

### With custom host config

```tsx
<AdaptiveCardHost
  card={card}
  hostConfig={{
    fontFamily: 'Segoe UI',
    spacing: { small: 3, default: 8, medium: 20, large: 30, extraLarge: 40, padding: 8 },
  }}
  onAction={handleCardAction}
/>
```

## Notes

- Requires the adaptivecards and adaptivecards-templating packages (included as dependencies).
- Uses the Fluent UI 9 theme to style card elements consistently with your app.
- For automatic content-type detection including Adaptive Cards, use ContentRenderer instead.
- Card actions (Action.OpenUrl, Action.Submit, Action.Execute) are forwarded to the onAction callback.
