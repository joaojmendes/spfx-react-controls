# Poll

A single-question poll card. Users pick one option and select **Vote**; the card then shows
the results as percentage bars with the total number of votes. The control is presentational:
the host stores votes and supplies the counts.

## Features

- Radio-style options with keyboard support (`Enter` or `Space` selects).
- Asynchronous `onVote`: the button shows "Submitting…" until the returned promise settles.
- Results view with a percentage bar per option and a checkmark on the user's choice.
- Starts in the results view when `selectedKey` is set (the user has already voted).
- Optional description, custom icon, and disabled options.

## Usage

```tsx
import * as React from 'react';
import { Poll } from '@spteck/spfx-react-controls';
import type { IPollOption } from '@spteck/spfx-react-controls';

const initialOptions: IPollOption[] = [
  { key: 'mon', text: 'Monday', votes: 12 },
  { key: 'wed', text: 'Wednesday', votes: 15 },
  { key: 'fri', text: 'Friday', votes: 7 },
];

export const TeamSyncPoll: React.FC = () => {
  const [options, setOptions] = React.useState(initialOptions);

  return (
    <Poll
      question="Best day for the Contoso team sync?"
      description="Pick one option. Results appear after you vote."
      options={options}
      onVote={async (key) => {
        await saveVote(key); // for example, add an item to a SharePoint list
        setOptions((current) =>
          current.map((o) => (o.key === key ? { ...o, votes: o.votes + 1 } : o)),
        );
      }}
    />
  );
};
```

Also available from the focused entry point `@spteck/spfx-react-controls/poll`.

The control does not change vote counts. Update the `votes` of the options after a
successful vote. If the `onVote` promise rejects, the poll stays in the voting view.

### User who already voted

```tsx
<Poll question="Best day for the Contoso team sync?" options={options} selectedKey="wed" />
```

`selectedKey` is read when the control mounts.

## Props

### `Poll`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `question` | `string` | — | **Required.** Poll question; also the accessible label. |
| `description` | `string` | — | Text shown below the question. |
| `icon` | `React.ReactNode` | `<PollRegular />` | Icon shown beside the question. |
| `options` | `IPollOption[]` | — | **Required.** Options and their vote counts. |
| `selectedKey` | `string` | — | Key of the option the current user already voted for. When set, the results are shown. |
| `showResultsBeforeVote` | `boolean` | `false` | Shows the results instead of the options. The vote button is hidden, so users cannot vote while this is `true`. |
| `onVote` | `(key: string, option: IPollOption) => Promise<void> \| void` | — | Called when the user selects **Vote**. The results are shown after it resolves. |
| `disabled` | `boolean` | `false` | Disables all options and voting. |
| `className` | `string` | — | Class name on the root element. |
| `style` | `React.CSSProperties` | — | Inline style on the root element. |

## Types

### `IPollOption`

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `key` | `string` | — | **Required.** Unique option key. |
| `text` | `string` | — | **Required.** Option label. |
| `votes` | `number` | — | **Required.** Current vote count. |
| `disabled` | `boolean` | — | Disables this option. |
