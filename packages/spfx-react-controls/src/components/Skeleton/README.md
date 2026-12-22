# SkeletonLoader

Shows animated placeholder blocks ("bones") in the shape of your component while it loads, then
reveals the real content. Use it instead of a spinner when the final layout is known, to avoid
layout shifts.

## Features

- Wraps any component: while `loading` is `true` the children are rendered but hidden, and bones
  are drawn on top of them.
- Generates bones automatically from the rendered children, or uses bones you supply through
  `initialBones` or `registerBones`.
- Responsive bones: supply several layouts keyed by minimum container width.
- `pulse`, `shimmer` or `solid` animation, optional staggered fade-in and fade-out transition.
- Global defaults through `configureSkeletonLoader`.
- Uses `darkColor` when `SPFxControlsProvider` reports a dark SharePoint theme.
- The root has `role="status"`; while loading it sets `aria-busy="true"` and a localized
  `aria-label` ("Loading content").

## Usage

```tsx
import * as React from 'react';
import { SkeletonLoader } from '@spteck/spfx-react-controls';

interface IProfileHeaderProps {
  loading: boolean;
  displayName?: string;
  jobTitle?: string;
}

export const ProfileHeader: React.FC<IProfileHeaderProps> = ({ loading, displayName, jobTitle }) => (
  <SkeletonLoader loading={loading} animate="shimmer">
    <div style={{ display: 'flex', gap: 12, padding: 16 }}>
      <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#e0e0e0' }} />
      <div style={{ flex: 1 }}>
        <h3 style={{ margin: 0 }}>{displayName ?? 'Adele Vance'}</h3>
        <p style={{ margin: '4px 0 0' }}>{jobTitle ?? 'Retail Manager'}</p>
      </div>
    </div>
  </SkeletonLoader>
);
```

Also available from the focused entry point `@spteck/spfx-react-controls/skeleton`.

### How bones are resolved

`SkeletonLoader` uses the first available source:

1. The `initialBones` prop.
2. Bones registered for `name` with `registerBones`.
3. An automatic snapshot of the rendered children, taken once on the first animation frame while
   `loading` is `true`. Render the children with placeholder values while data loads so the
   snapshot captures the final layout.

Leaf elements (elements without visible children, `img`, `svg`, `video`, `canvas`, form controls,
and `p`, `h1`–`h6`, `li`, `td`, `th`) become bones. Bones are scaled vertically to the current
container height. When no bones are available, `fallback` is shown instead.

### Animation and transitions

```tsx
import { Spinner } from '@fluentui/react-components';

<SkeletonLoader
  loading={loading}
  animate="pulse"
  stagger={120}
  transition={400}
  fallback={<Spinner label="Loading documents..." />}
>
  <RecentDocuments />
</SkeletonLoader>
```

### Global defaults

```tsx
import { configureSkeletonLoader } from '@spteck/spfx-react-controls';

configureSkeletonLoader({
  color: '#e5e5e5',
  darkColor: '#2a2a2a',
  animate: 'shimmer',
  shimmerColor: '#ebebeb',
  darkShimmerColor: '#333333',
  speed: '2s',
  shimmerAngle: 110,
});
```

### Pre-generated bones

Call `snapshotBones(element, name)` on a rendered element to produce a `SkeletonResult`, store it
as JSON, and register it so the skeleton is available before the component renders.

```tsx
import { registerBones, SkeletonLoader } from '@spteck/spfx-react-controls';
import type { SkeletonResult } from '@spteck/spfx-react-controls';

const profileCardBones: SkeletonResult = {
  name: 'profile-card',
  viewportWidth: 320,
  width: 320,
  height: 80,
  bones: [
    { x: 5, y: 16, w: 15, h: 48, r: '50%' },
    { x: 25, y: 18, w: 50, h: 20, r: 4 },
    { x: 25, y: 46, w: 70, h: 16, r: 4 },
  ],
};

registerBones({ 'profile-card': profileCardBones });

<SkeletonLoader loading={loading} name="profile-card">
  <ProfileCard />
</SkeletonLoader>
```

For responsive layouts register `{ breakpoints: { 0: mobileBones, 768: desktopBones } }`. The
largest breakpoint that is less than or equal to the container width is used; when none matches,
the smallest breakpoint is used.

## Requirements

- The default bone colors are Fluent UI v9 theme tokens (`tokens.colorNeutralStencil1`,
  `tokens.colorNeutralStencil2`). Render inside `SPFxControlsProvider` (see
  [SPFx context and theme](../../spfx/README.md)) or a Fluent UI `FluentProvider`, or set `color`.

## Props

### `SkeletonLoader`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `loading` | `boolean` | — | **Required.** Shows the skeleton when `true` and the children when `false`. |
| `children` | `React.ReactNode` | — | **Required.** The component to render. It stays mounted (hidden) while loading. |
| `name` | `string` | — | Key used to look up bones registered with `registerBones`. Also written to the `data-skeleton` attribute. |
| `initialBones` | `SkeletonResult \| ResponsiveBones` | — | Pre-generated bones. Takes precedence over registered and automatic bones. |
| `color` | `string` | `tokens.colorNeutralStencil1` | Bone fill color. Overrides the global `color`. |
| `darkColor` | `string` | — | Bone fill color used in a dark theme. Falls back to `color` when not set. |
| `animate` | `AnimationStyle` | `'pulse'` | Animation style. `true` means `'pulse'` and `false` means `'solid'`. Falls back to the global `animate`. |
| `stagger` | `number \| boolean` | `false` | Fades bones in one after another with this delay in ms. `true` means 80 ms. |
| `transition` | `number \| boolean` | `false` | Fades the skeleton out over this duration in ms when `loading` becomes `false`. `true` means 300 ms. |
| `boneClass` | `string` | — | CSS class applied to every bone. Falls back to the global `boneClass`. |
| `className` | `string` | — | Additional CSS class for the root element. |
| `style` | `React.CSSProperties` | — | Inline styles for the root element. |
| `fallback` | `React.ReactNode` | — | Centered content shown while loading when no bones are available. |
| `fixture` | `React.ReactNode` | — | Content rendered instead of `children` when `window.__SKELETON_BUILD === true` (build-time bone capture). |
| `snapshotConfig` | `SnapshotConfig` | — | Controls how bones are extracted from the DOM. |

## Functions

| Function | Signature | Description |
| --- | --- | --- |
| `configureSkeletonLoader` | `(config: SkeletonLoaderConfig) => void` | Merges `config` into the global defaults used by every `SkeletonLoader`. |
| `registerBones` | `(map: Record<string, SkeletonResult \| ResponsiveBones>) => void` | Registers bones by name for lookup through the `name` prop. |
| `snapshotBones` | `(el: Element, name?: string, config?: SnapshotConfig) => SkeletonResult` | Walks the children of `el` and returns their layout as bones. `name` defaults to `'component'`. |
| `useSkeletonExtract` | `(containerRef, loading, activeBones, name?, snapshotConfig?) => SkeletonResult \| null` | Hook used by `SkeletonLoader` to snapshot the element marked `data-skeleton-content` inside `containerRef` once while `loading` is `true` and `activeBones` is `null`. |

## Types

### `SkeletonLoaderConfig`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `color` | `string` | `tokens.colorNeutralStencil1` | Bone fill color. |
| `darkColor` | `string` | — | Bone fill color in a dark theme. |
| `animate` | `AnimationStyle` | `'pulse'` | Animation style. |
| `stagger` | `number \| boolean` | — | Not applied currently: the `stagger` prop defaults to `false`, which takes precedence. |
| `transition` | `number \| boolean` | — | Not applied currently: the `transition` prop defaults to `false`, which takes precedence. |
| `boneClass` | `string` | — | CSS class applied to every bone. |
| `shimmerColor` | `string` | `tokens.colorNeutralStencil2` | Shimmer highlight color. Used only when `color` or `darkColor` is set. |
| `darkShimmerColor` | `string` | `tokens.colorNeutralStencil2` | Shimmer highlight color in a dark theme. Used only when `color` or `darkColor` is set. |
| `speed` | `string` | `'1.5s'` (pulse), `'1.8s'` (shimmer) | Animation duration as a CSS time value. |
| `shimmerAngle` | `number` | `110` | Shimmer gradient angle in degrees. |

### `SkeletonResult`

| Property | Type | Description |
| --- | --- | --- |
| `name` | `string` | Name of the captured component. |
| `viewportWidth` | `number` | Width at capture time. |
| `width` | `number` | Width of the captured root in px. |
| `height` | `number` | Height of the captured root in px. |
| `bones` | `Bone[]` | The bones. |

### `ResponsiveBones`

| Property | Type | Description |
| --- | --- | --- |
| `breakpoints` | `Record<number, SkeletonResult>` | Bones keyed by minimum container width in px. |

### `Bone`

| Property | Type | Description |
| --- | --- | --- |
| `x` | `number` | Left offset as a percentage of the root width. |
| `y` | `number` | Top offset in px. |
| `w` | `number` | Width as a percentage of the root width. |
| `h` | `number` | Height in px. |
| `r` | `number \| string` | Border radius: px number, `'50%'` for circles, or a CSS string. |
| `c` | `boolean` | Marks a container surface. Container bones are not drawn. |

`CompactBone` is the tuple form `[x, y, w, h, r, c?]`, and `AnyBone` is `Bone | CompactBone`. The
runtime normalizes both forms, but `SkeletonResult.bones` is typed as `Bone[]`.

### `SnapshotConfig`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `leafTags` | `string[]` | — | Extra tag names always treated as single bones. |
| `captureRoundedBorders` | `boolean` | `true` | Treat elements with a visible border and border radius as container surfaces. |
| `excludeTags` | `string[]` | — | Tag names skipped entirely. |
| `excludeSelectors` | `string[]` | — | CSS selectors skipped entirely. |

### `AnimationStyle`

`'pulse' | 'shimmer' | 'solid' | boolean`
