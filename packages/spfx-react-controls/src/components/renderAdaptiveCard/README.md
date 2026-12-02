# RenderAdaptiveCard

Renders an Adaptive Card template bound to a data object, using the standard `adaptivecards` renderer
and its default styling. Use it for simple, read-only cards; use
[`AdaptiveCardHost`](../adaptiveCardHost/README.md) when you need Fluent UI styling, themes, or action
handling.

## Features

- Expands the template with [Adaptive Cards templating](https://learn.microsoft.com/adaptive-cards/templating/)
  (`${...}` expressions) using `data` as `$root`.
- Renders with the default `adaptivecards` host configuration.
- Re-renders the card when `card` or `data` change.
- The card is wrapped in an element with `role="region"` and a localized "Adaptive Card" label.

## Usage

```tsx
import * as React from 'react';
import { RenderAdaptiveCard } from '@spteck/spfx-react-controls';

const template = {
  type: 'AdaptiveCard',
  $schema: 'http://adaptivecards.io/schemas/adaptive-card.json',
  version: '1.5',
  body: [
    { type: 'TextBlock', text: '${title}', size: 'Large', weight: 'Bolder', wrap: true },
    { type: 'TextBlock', text: 'Owner: ${owner}', isSubtle: true },
    {
      type: 'FactSet',
      facts: [
        { title: 'Status', value: '${status}' },
        { title: 'Due date', value: '${dueDate}' },
      ],
    },
  ],
};

const data = {
  title: 'Intranet migration',
  owner: 'Megan Bowen',
  status: 'In progress',
  dueDate: '2026-12-15',
};

export const ProjectCard: React.FC = () => <RenderAdaptiveCard card={template} data={data} />;
```

Also available from the focused entry point `@spteck/spfx-react-controls/render-adaptive-card`.

Card actions are not wired to any handler. For `Action.Submit`, `Action.OpenUrl`, or `Action.Execute`,
use `AdaptiveCardHost` and its `onInvokeAction` callback.

## Props

### `RenderAdaptiveCard`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `card` | `any` | — | **Required.** Adaptive Card JSON template. |
| `data` | `any` | — | **Required.** Data bound to the template as `$root`. Pass `{}` for a static card. |
