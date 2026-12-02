# Popup

A floating popup overlay anchored to a screen coordinate. Closes on outside click or Escape key. Rendered via a React Portal into the document body.

## Import

```tsx
import { Popup } from '@spteck/spfx-react-controls';
import type { PopupProps } from '@spteck/spfx-react-controls';
```

Also available from the focused entry point `@spteck/spfx-react-controls/popup`.

## Props

### `PopupProps`

| Prop | Type | Required | Default | Description |
| --- | --- | --- | --- | --- |
| `anchorPoint` | `{ left: number; top: number }` | Yes | — | Viewport coordinates in pixels for the popup's top-left corner |
| `isOpen` | `boolean` | Yes | — | Whether the popup is visible. Nothing is rendered when `false` |
| `onClose` | `() => void` | Yes | — | Called on an outside mouse down or when Escape is pressed |
| `children` | `React.ReactNode` | Yes | — | Popup content |
| `excludeRefs` | `React.RefObject<HTMLElement>[]` | No | — | Elements whose clicks should not close the popup (for example, the trigger button) |
| `theme` | `Theme` | No | — | Fluent UI theme. When set, the popup is wrapped in its own `FluentProvider`. Because the popup is portaled outside your provider's DOM element, pass the current theme so Fluent token styles apply inside it |
| `className` | `string` | No | — | Class name applied to the popup `Card` |
| `styles` | `React.CSSProperties` | No | — | Inline styles merged into the popup `Card` (after the positioning styles) |

## Examples

### Context menu popup

```tsx
import * as React from 'react';
import { Popup } from '@spteck/spfx-react-controls';

export function DocumentContextMenu() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [anchor, setAnchor] = React.useState({ left: 0, top: 0 });

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setAnchor({ left: e.clientX, top: e.clientY });
    setIsOpen(true);
  };

  return (
    <div onContextMenu={handleContextMenu}>
      Right-click Q3 Sales Report.docx
      <Popup anchorPoint={anchor} isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <div style={{ padding: 8 }}>
          <div>Open</div>
          <div>Share</div>
          <div>Delete</div>
        </div>
      </Popup>
    </div>
  );
}
```

### Button-anchored popup

```tsx
import * as React from 'react';
import { Button } from '@fluentui/react-components';
import { Popup } from '@spteck/spfx-react-controls';

export function FilterPopup() {
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = React.useState(false);
  const [anchor, setAnchor] = React.useState({ left: 0, top: 0 });

  const handleClick = () => {
    const rect = buttonRef.current!.getBoundingClientRect();
    setAnchor({ left: rect.left, top: rect.bottom + 4 });
    setIsOpen(true);
  };

  return (
    <>
      <Button ref={buttonRef} onClick={handleClick}>Filters</Button>
      <Popup
        anchorPoint={anchor}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        excludeRefs={[buttonRef]}
      >
        <div style={{ padding: 16, minWidth: 200 }}>
          <p>Filter options here</p>
        </div>
      </Popup>
    </>
  );
}
```

### Customize popup card style

```tsx
import * as React from 'react';
import { Popup } from '@spteck/spfx-react-controls';

export function StyledPopup() {
  const [isOpen, setIsOpen] = React.useState(true);

  return (
    <Popup
      anchorPoint={{ left: 120, top: 120 }}
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
      className="my-popup-card"
      styles={{
        minWidth: 280,
        borderRadius: 12,
        border: '1px solid #d1d1d1',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.18)',
        padding: 12,
      }}
    >
      <div>Custom card look and feel</div>
    </Popup>
  );
}
```

## Notes

- Popup uses a React Portal to render into `document.body`, avoiding z-index and overflow clipping issues. It uses `position: fixed` and `z-index: 1000`.
- After opening, the position is adjusted so the popup stays inside the viewport (10px from the right or bottom edge when it would overflow).
- Outside mouse downs anywhere except inside `excludeRefs` close the popup. The listener is attached on the next animation frame, so the click that opened the popup does not close it.
- The Escape key also closes the popup.
- The popup `Card` has `role="dialog"` and `aria-modal="true"`. Focus is not moved or trapped.
- For a side panel or modal dialog, use [RenderDrawer](../renderDrawer/README.md) or [RenderDialog](../renderDialog/README.md) instead.
