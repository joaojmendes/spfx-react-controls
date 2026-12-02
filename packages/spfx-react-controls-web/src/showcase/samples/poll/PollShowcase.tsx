import React, { useState } from 'react';
import { tokens } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import {
  pollBasicCode,
  pollGraphCode,
  pollResultsBeforeVoteCode,
  pollDisabledCode,
  pollAlreadyVotedCode,
} from '../../data/pollShowcaseCodeSamples';
import { pollProps } from '../../data/componentProps';
import { Poll, Stack, TypographyControl } from '@spteck/spfx-react-controls';
import type { IPollOption } from '@spteck/spfx-react-controls';

/* ─── Option sets ─── */

const frameworkOptions: IPollOption[] = [
  { key: 'react', text: 'React', votes: 5 },
  { key: 'vue', text: 'Vue', votes: 3 },
  { key: 'svelte', text: 'Svelte', votes: 4 },
];

const syncDayOptions: IPollOption[] = [
  { key: 'mon', text: 'Monday', votes: 12 },
  { key: 'tue', text: 'Tuesday', votes: 7 },
  { key: 'wed', text: 'Wednesday', votes: 15 },
];

const asyncStandupOptions: IPollOption[] = [
  { key: 'yes', text: 'Yes', votes: 34 },
  { key: 'no', text: 'No', votes: 9 },
];

const offsiteOptions: IPollOption[] = [
  { key: 'a', text: 'Option A', votes: 6 },
  { key: 'b', text: 'Option B', votes: 6 },
];

const coffeeCornerOptions: IPollOption[] = [
  { key: 'north', text: 'North wing', votes: 18 },
  { key: 'south', text: 'South wing', votes: 11 },
];

/* ─── Page ─── */

export const PollShowcase: React.FC = () => {
  const [lastVote, setLastVote] = useState<string | undefined>(undefined);
  const [graphVote, setGraphVote] = useState<string | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Poll"
        description="A single-question voting control with an accessible radio list, live results with animated bars, and a callback-based onVote handler so you can wire it to Graph, a SharePoint list, or Viva Engage."
      />

      {/* Basic — vote then see results */}
      <ShowcaseSection
        title="Basic Poll"
        description="Select an option and submit to reveal results. The bar chart animates in and the user's own choice is highlighted with a checkmark."
        properties={pollProps}
        code={pollBasicCode}
      >
        <Stack direction="vertical" gap="m">
          <Poll
            question="Which framework should we use for the new widget?"
            description="Pick one option below"
            options={frameworkOptions}
            onVote={(key) => setLastVote(key)}
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            Last vote event: <strong>{lastVote ?? 'none yet'}</strong>
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* Async onVote, e.g. Graph / SharePoint list */}
      <ShowcaseSection
        title="Async Vote Handler"
        description="onVote can return a promise — the control shows a submitting state on the button and only reveals results once the write resolves. Wire this to Microsoft Graph, a SharePoint list, or Viva Engage."
        code={pollGraphCode}
      >
        <Stack direction="vertical" gap="m">
          <Poll
            question="Best day for the team sync?"
            options={syncDayOptions}
            onVote={async (key) => {
              setSubmitting(true);
              await new Promise((resolve) => setTimeout(resolve, 900));
              setSubmitting(false);
              setGraphVote(key);
            }}
          />
          <TypographyControl fontSize="xs" color={tokens.colorNeutralForeground3}>
            {submitting ? 'Submitting…' : `Saved vote: ${graphVote ?? 'none yet'}`}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* Results visible before voting */}
      <ShowcaseSection
        title="Live Results Before Voting"
        description="Set showResultsBeforeVote to always show the current tally, even before the user has cast a vote — useful for open/transparent polls."
        code={pollResultsBeforeVoteCode}
      >
        <Poll
          question="Should Friday stand-ups move to async?"
          options={asyncStandupOptions}
          showResultsBeforeVote
          onVote={(key) => setLastVote(key)}
        />
      </ShowcaseSection>

      {/* Already voted, opens straight to results */}
      <ShowcaseSection
        title="Pre-filled Vote"
        description="Pass selectedKey to open straight into the results view — e.g. after loading the current user's existing vote from Graph on mount."
        code={pollAlreadyVotedCode}
      >
        <Poll
          question="Where should the new coffee corner go?"
          options={coffeeCornerOptions}
          selectedKey="north"
        />
      </ShowcaseSection>

      {/* Disabled / closed poll */}
      <ShowcaseSection
        title="Closed Poll"
        description="Use disabled to lock a poll after it closes. Options and the Vote button become inert while results stay visible."
        code={pollDisabledCode}
      >
        <Poll
          question="Q3 offsite location (poll closed)"
          options={offsiteOptions}
          selectedKey="a"
          disabled
        />
      </ShowcaseSection>
    </Stack>
  );
};
