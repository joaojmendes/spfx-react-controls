# StackedUsers

Displays multiple user avatars in an overlapping stack or spread layout. Shows an overflow count when there are more users than maxVisible. Integrates with UserCard for hover details.

## Import

```tsx
import { StackedUsers } from '@spteck/react-controls-v2';
```

## Props

### IStackedUsersProps

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| users | User[] | Yes | — | Array of Microsoft Graph User objects |
| maxVisible | number | No | 5 | Maximum avatars to display before showing overflow count |
| avatarSize | AvatarSize | No | 32 | Fluent UI avatar size |
| showHoverCard | boolean | No | true | Show UserCard hover card on each avatar |
| context | BaseComponentContext | No | — | SPFx context override for UserCard/Graph API |
| className | string | No | — | Additional CSS class |
| layout | "stack" or "spread" | No | "stack" | Overlapping stack or evenly spread |
| overflowText | string | No | — | Custom text for the overflow button (e.g. "+5 more") |

## Examples

### Compact avatar stack

```tsx
<StackedUsers
  users={teamMembers}
  maxVisible={5}
  context={appContext}
/>
```

### Spread layout with larger avatars

```tsx
<StackedUsers
  users={assignees}
  maxVisible={4}
  avatarSize={40}
  layout="spread"
  context={appContext}
/>
```

### Avatar-only without hover cards

```tsx
<StackedUsers
  users={viewers}
  maxVisible={3}
  showHoverCard={false}
  avatarSize={24}
/>
```

### In a card footer (document owners)

```tsx
<Card
  cardHeader="Q4 Report"
  cardBody={<p>Annual financial summary</p>}
  cardFooterContent={
    <Stack horizontal verticalAlign="center" columnGap={8}>
      <span style={{ fontSize: 12, color: '#666' }}>Shared with</span>
      <StackedUsers users={sharedWith} maxVisible={3} avatarSize={24} context={appContext} />
    </Stack>
  }
/>
```

## Notes

- When users.length > maxVisible, an overflow button showing "+N" appears.
- In "stack" layout, avatars overlap with a slight z-index stacking.
- In "spread" layout, avatars are displayed side by side with even spacing.
- Requires User objects from Microsoft Graph types (@microsoft/microsoft-graph-types).
