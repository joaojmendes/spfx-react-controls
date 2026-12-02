# ActivityItem

Displays an event, its actor or activity icon, optional comments, and a timestamp. The component uses Fluent UI v9 `Avatar` internally while retaining the familiar Fluent UI v8 ActivityItem rendering contract and static class hooks.

## Import

```tsx
import { ActivityItem } from '@spteck/react-controls-v2';
```

## Basic usage

```tsx
import { Comment24Regular } from '@fluentui/react-icons';
import { ActivityItem, TypographyControl } from '@spteck/react-controls-v2';

<ActivityItem
  activityIcon={<Comment24Regular />}
  activityDescription={
    <TypographyControl>
      Adele commented on Quarterly plan.docx
    </TypographyControl>
  }
  comments="The review is ready."
  timeStamp="12 minutes ago"
/>
```

## Personas

`activityPersonas` takes precedence over `activityIcon`. A single non-compact persona renders at 32px. Multiple personas and all compact personas render at 16px. Normal mode displays at most four personas; compact mode displays at most three.

```tsx
<ActivityItem
  activityPersonas={[
    { key: 'adele', text: 'Adele Vance', imageInitials: 'AV' },
    { key: 'diego', text: 'Diego Siciliani', imageInitials: 'DS' },
  ]}
  activityDescription="Adele and Diego edited the launch plan"
  timeStamp="9:27 AM"
/>
```

Persona entries accept the v8-compatible `text`, `imageUrl`, `imageInitials`, and `imageAlt` fields as well as Fluent UI v9 `AvatarProps` such as `name`, `image`, `initials`, `color`, and `shape`.

## Compact mode

Compact mode renders one truncated line. Default comments and timestamps are hidden, but custom render callbacks can render either one when needed. `animateBeaconSignal` adds the optional one-shot beacon, content slide, and fade animations.

```tsx
<ActivityItem
  isCompact
  animateBeaconSignal
  activityPersonas={[{ text: 'Adele Vance', imageInitials: 'AV' }]}
  activityDescription="Adele updated the launch plan"
  beaconColorOne="var(--colorBrandBackground)"
  beaconColorTwo="var(--colorBrandBackgroundHover)"
/>
```

The animations are disabled when the user enables reduced motion.

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `activityDescription` | `React.ReactNode` | - | Rich activity description. |
| `activityDescriptionText` | `string` | - | Deprecated text alias for `activityDescription`. |
| `activityIcon` | `React.ReactNode` | - | Icon displayed when personas are not supplied. |
| `activityPersonas` | `readonly IActivityItemPersona[]` | - | Persona cluster displayed instead of the icon. |
| `comments` | `React.ReactNode` | - | Rich comments shown in normal mode. |
| `commentText` | `string` | - | Deprecated text alias for `comments`. |
| `isCompact` | `boolean` | `false` | Enables the single-line compact layout. |
| `timeStamp` | `React.ReactNode` | - | Timestamp shown in normal mode. |
| `animateBeaconSignal` | `boolean` | `false` | Animates a beacon on compact items. |
| `beaconColorOne` | `string` | Fluent brand color | Inner beacon color. |
| `beaconColorTwo` | `string` | Fluent brand hover color | Outer beacon color. |
| `onRenderIcon` | `ActivityItemRenderFunction` | Default renderer | Replaces the icon or persona renderer. |
| `onRenderActivityDescription` | `ActivityItemRenderFunction` | Default renderer | Replaces the description renderer. |
| `onRenderComments` | `ActivityItemRenderFunction` | Default renderer | Replaces the comments renderer. |
| `onRenderTimeStamp` | `ActivityItemRenderFunction` | Default renderer | Replaces the timestamp renderer. |
| `styles` | `IActivityItemStyles` | - | Emotion style-slot overrides. |

Native `HTMLDivElement` attributes are forwarded to the root, and `ref` resolves to that root element.

## Style slots

`IActivityItemStyles` exposes `root`, `pulsingBeacon`, `activityContent`, `activityPersona`, `activityText`, `activityTypeIcon`, `commentText`, `doublePersona`, `isCompactRoot`, `isCompactIcon`, `isCompactContent`, `isCompactPersona`, `isCompactPersonaContainer`, `personaContainer`, `timeStamp`, and `isCompactTimeStamp`.

Each slot accepts an Emotion `CSSObject`. Default colors, spacing, typography, and animation values use Fluent UI tokens.

## Static class hooks

The rendered structure retains these v8-compatible hooks where practical:

- `ms-ActivityItem`
- `ms-ActivityItem-activityTypeIcon`
- `ms-ActivityItem-pulsingBeacon`
- `ms-ActivityItem-personaContainer`
- `ms-ActivityItem-activityPersona`
- `ms-ActivityItem-activityContent`
- `ms-ActivityItem-activityText`
- `ms-ActivityItem-commentText`
- `ms-ActivityItem-timeStamp`