# Layout

A named-area CSS Grid layout component. Define a grid template with named areas and use LayoutItem to place children into those areas by name.

## Import

```tsx
import { Layout, LayoutItem } from '@spteck/spfx-react-controls';
import type { ILayoutConfig } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/layout`.

## Props

### ILayoutProps

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `layoutConfig` | `ILayoutConfig` | See description | Grid configuration (areas, columns, rows). The built-in default uses unquoted areas `'header header header'`, `'sidebar content sidebar'`, `'footer footer footer'`, which do not form a valid `grid-template-areas` value, so always pass a `layoutConfig`. |
| `maxWith` | `string` | — | Maximum width of the layout container (note the prop name spelling). |
| `area` | `string` | — | Grid area name used when this layout is itself a child of another `Layout`. |
| `columns` | `string` | — | Declared but not applied. Use `layoutConfig.columns`. |
| `rows` | `string` | — | Declared but not applied. Use `layoutConfig.rows`. |
| `className` | `string` | — | Additional CSS class. |
| `children` | `React.ReactNode` | — | Layout items (use LayoutItem). |

### ILayoutConfig

| Prop | Type | Description |
| --- | --- | --- |
| `areas` | `string[]` | **Required.** One string per row. Each string must include its own double quotes (for example `'"header header"'`), because the strings are joined with spaces into `grid-template-areas`. |
| `columns` | `string` | **Required.** CSS `grid-template-columns` value. |
| `rows` | `string` | **Required.** CSS `grid-template-rows` value. |

### ILayoutItemProps

| Prop | Type | Description |
| --- | --- | --- |
| `area` | `string` | The named grid area this item occupies. |
| `children` | `React.ReactNode` | Content of this area. |

## Examples

### Classic page layout

```tsx
const layoutConfig: ILayoutConfig = {
  areas: [
    '"header header"',
    '"nav    main"',
    '"footer footer"',
  ],
  columns: '220px 1fr',
  rows: '64px 1fr 48px',
};

<Layout layoutConfig={layoutConfig}>
  <LayoutItem area="header">
    <header style={{ background: '#0078d4', color: '#fff', padding: '0 16px' }}>
      Contoso Intranet
    </header>
  </LayoutItem>
  <LayoutItem area="nav">
    <nav style={{ background: '#f3f2f1', padding: 16 }}>Navigation</nav>
  </LayoutItem>
  <LayoutItem area="main">
    <main style={{ padding: 24 }}>Main content</main>
  </LayoutItem>
  <LayoutItem area="footer">
    <footer style={{ background: '#f3f2f1', padding: '0 16px' }}>© 2026 Contoso Ltd.</footer>
  </LayoutItem>
</Layout>
```

### Two-column dashboard

```tsx
<Layout
  layoutConfig={{
    areas: ['"sidebar content"'],
    columns: '300px 1fr',
    rows: '1fr',
  }}
>
  <LayoutItem area="sidebar">
    <aside style={{ padding: 16, borderRight: '1px solid #e0e0e0' }}>Sidebar</aside>
  </LayoutItem>
  <LayoutItem area="content">
    <section style={{ padding: 24 }}>Dashboard panels</section>
  </LayoutItem>
</Layout>
```

## Notes

- Layout wraps each child element in a `div` whose `gridArea` is the child's `area` prop (or `area-<index>` when the child has none). LayoutItem also sets `gridArea` on its own wrapper. The area name must match a name used in `layoutConfig.areas`.
- The root element always has `id="-Layout"`.
- For simpler grid layouts without named areas, use Grid.
- Combine with Stack inside each LayoutItem for further flex arrangement.
