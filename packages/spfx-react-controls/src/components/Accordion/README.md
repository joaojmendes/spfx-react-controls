# Accordion

An accessible, Fluent UI 2 styled accordion. It mirrors the PnP
[`AccessibleAccordion`](https://pnp.github.io/sp-dev-fx-controls-react/controls/AccessibleAccordion/)
composition API — `Accordion`, `AccordionItem`, `AccordionItemHeading`,
`AccordionItemButton`, `AccordionItemPanel`, `AccordionItemState` — while using
the repository's Fluent UI 9 tokens and `@emotion/css` styling.

## Features

- **Compound API** — the same six sub-components as the PnP control, so existing
  markup ports over unchanged.
- **Accessible by construction** — each header is a real `<button>` inside a
  `role="heading"` element with a configurable `aria-level`; the button owns
  `aria-expanded` / `aria-controls` and the panel owns `role="region"` /
  `aria-labelledby`.
- **Keyboard support** — native button semantics give `Tab`, `Shift+Tab`,
  `Enter` and `Space` for free, with a visible `:focus-visible` ring.
- **Expansion policies** — `allowMultipleExpanded`, `allowZeroExpanded` and
  `preExpanded` behave exactly like the PnP control.
- **Two appearances** — `card` (flat rows separated by hairline dividers, like
  the classic SPFx `AccessibleAccordion`) and `subtle` (borderless list).
- **Three densities** — `small`, `medium`, `large`.
- **Theme aware** — every colour, radius, shadow and spacing value comes from
  Fluent UI design tokens, so the control follows the SPFx theme resolved by
  `SPFxControlsProvider`.

## Usage

```tsx
import {
  Accordion,
  AccordionItem,
  AccordionItemHeading,
  AccordionItemButton,
  AccordionItemPanel,
} from '@spteck/spfx-react-controls';

<Accordion allowMultipleExpanded preExpanded={['intro']}>
  <AccordionItem uuid="intro">
    <AccordionItemHeading>
      <AccordionItemButton>What is this control?</AccordionItemButton>
    </AccordionItemHeading>
    <AccordionItemPanel>
      <p>A Fluent UI 2 accordion built on the repository patterns.</p>
    </AccordionItemPanel>
  </AccordionItem>

  <AccordionItem uuid="a11y">
    <AccordionItemHeading aria-level={2}>
      <AccordionItemButton>Is it accessible?</AccordionItemButton>
    </AccordionItemHeading>
    <AccordionItemPanel>
      <p>Yes — headings, buttons and regions are wired with ARIA attributes.</p>
    </AccordionItemPanel>
  </AccordionItem>
</Accordion>;
```

Also available from the focused entry point `@spteck/spfx-react-controls/accordion`.

### Reading the item state

```tsx
<AccordionItemButton>
  <AccordionItemState>
    {({ expanded }) => (expanded ? 'Hide details' : 'Show details')}
  </AccordionItemState>
</AccordionItemButton>
```

## Props

### `Accordion`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | — | `AccordionItem` elements. |
| `allowMultipleExpanded` | `boolean` | `false` | Keep other items expanded when a new one expands. |
| `allowZeroExpanded` | `boolean` | `false` | Allow collapsing the last remaining expanded item. |
| `preExpanded` | `(string \| number)[]` | `[]` | Uuids expanded on mount. |
| `onChange` | `(expandedUuids: string[]) => void` | — | Called with the uuids of the currently expanded items. |
| `appearance` | `'card' \| 'subtle'` | `'card'` | Visual treatment: `card` draws hairline dividers above the first item, between items and below the last item; `subtle` is a borderless list. |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Density of headers and panels. |
| `disabled` | `boolean` | `false` | Disables every item. |
| `className` | `string` | — | Extra class on the root element. |
| `style` | `React.CSSProperties` | — | Inline style overrides on the root element. |

### `AccordionItem`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | — | Heading and panel. |
| `uuid` | `string \| number` | auto-generated | Stable identifier reported through `onChange`. |
| `dangerouslySetExpanded` | `boolean` | — | Forces the expanded state. Overrides the accordion state. |
| `disabled` | `boolean` | `false` | Disables this item only. |
| `className` | `string` | — | Extra class on the item element. |
| `style` | `React.CSSProperties` | — | Inline style overrides on the item element. |

### `AccordionItemHeading`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | — | Usually an `AccordionItemButton`. |
| `aria-level` | `number` | `3` | Heading level of the accessible heading element. |
| `className` | `string` | — | Extra class on the heading element. |
| `style` | `React.CSSProperties` | — | Inline style overrides on the heading element. |

### `AccordionItemButton`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | — | Button content, typically the item title. |
| `className` | `string` | — | Extra class on the button element. |
| `style` | `React.CSSProperties` | — | Inline style overrides on the button element. |

### `AccordionItemPanel`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `React.ReactNode` | — | Panel content. |
| `className` | `string` | — | Extra class on the panel element. |
| `style` | `React.CSSProperties` | — | Inline style overrides on the panel element. |

### `AccordionItemState`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `children` | `(state: IAccordionItemState) => React.ReactNode` | — | **Required.** Render prop receiving `{ expanded, disabled }` for the enclosing item. |

## Helpers

### `resetNextUuid`

```ts
resetNextUuid: () => void
```

Resets the counter used to generate uuids for items rendered without a `uuid`
prop. Intended for test suites and isomorphic rendering.

## Exports

```ts
import {
  Accordion,
  AccordionItem,
  AccordionItemHeading,
  AccordionItemButton,
  AccordionItemPanel,
  AccordionItemState,
  resetNextUuid,
  useAccordionStyles,
} from '@spteck/spfx-react-controls';
```

## Known limitations

- Panels are shown and hidden with the `hidden` attribute rather than an
  animated height transition, so content is never focusable while collapsed.
  This keeps the control accessible but means there is no expand animation.
- `dangerouslySetExpanded` overrides the displayed state of the item. Clicking
  its button still updates the accordion state and calls `onChange`, so the
  reported uuids can differ from what is shown. It exists for PnP parity and
  can harm accessibility.
- `preExpanded` is read on mount only; changing it later does not re-apply.
