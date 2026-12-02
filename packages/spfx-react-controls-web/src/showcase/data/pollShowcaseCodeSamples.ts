/* ─── Poll Showcase — Code Samples ─── */

export const pollBasicCode = `import { Poll } from '@spteck/spfx-react-controls';
import type { IPollOption } from '@spteck/spfx-react-controls';

const options: IPollOption[] = [
  { key: 'react',  text: 'React',  votes: 5 },
  { key: 'vue',    text: 'Vue',    votes: 3 },
  { key: 'svelte', text: 'Svelte', votes: 4 },
];

<Poll
  question="Which framework should we use for the new widget?"
  description="Pick one option below"
  options={options}
  onVote={(key) => console.log('Voted for', key)}
/>`;

export const pollGraphCode = `import { Poll } from '@spteck/spfx-react-controls';
import type { IPollOption } from '@spteck/spfx-react-controls';
import { useMemo } from 'react';

// Wire onVote to Graph, a SharePoint list, or Viva Engage — the
// control stays presentational and just awaits the promise.
const options: IPollOption[] = [
  { key: 'mon', text: 'Monday',    votes: 12 },
  { key: 'tue', text: 'Tuesday',   votes: 7 },
  { key: 'wed', text: 'Wednesday', votes: 15 },
];

<Poll
  question="Best day for the team sync?"
  options={options}
  onVote={async (key, option) => {
    await graphClient
      .api('/sites/{site-id}/lists/{list-id}/items')
      .post({ fields: { OptionKey: key, OptionText: option.text } });
  }}
/>`;

export const pollResultsBeforeVoteCode = `import { Poll } from '@spteck/spfx-react-controls';
import type { IPollOption } from '@spteck/spfx-react-controls';

const options: IPollOption[] = [
  { key: 'yes', text: 'Yes', votes: 34 },
  { key: 'no',  text: 'No',  votes: 9  },
];

// Live results are visible even before the user has voted.
<Poll
  question="Should Friday stand-ups move to async?"
  options={options}
  showResultsBeforeVote
  onVote={(key) => console.log('Voted for', key)}
/>`;

export const pollDisabledCode = `import { Poll } from '@spteck/spfx-react-controls';
import type { IPollOption } from '@spteck/spfx-react-controls';

const options: IPollOption[] = [
  { key: 'a', text: 'Option A', votes: 6 },
  { key: 'b', text: 'Option B', votes: 6 },
];

// A closed poll: disabled locks selection and hides the Vote button.
<Poll
  question="Q3 offsite location (poll closed)"
  options={options}
  selectedKey="a"
  disabled
/>`;

export const pollAlreadyVotedCode = `import { Poll } from '@spteck/spfx-react-controls';
import type { IPollOption } from '@spteck/spfx-react-controls';

const options: IPollOption[] = [
  { key: 'north', text: 'North wing',  votes: 18 },
  { key: 'south', text: 'South wing',  votes: 11 },
];

// Pass selectedKey to open straight into the results view, e.g. when
// you've already loaded the current user's vote from Graph on mount.
<Poll
  question="Where should the new coffee corner go?"
  options={options}
  selectedKey="north"
/>`;
