/*     Spoiler Showcase — Code Samples     */

export const spoilerBasicCode = `import { Spoiler } from '@spteck/spfx-react-controls';

<Spoiler maxHeight={80} showLabel="Show more" hideLabel="Hide">
  <p>This is some long content that will be clipped at 80px.</p>
  <p>Once expanded, the full content becomes visible with a smooth transition.</p>
  <p>Click "Show more" to reveal, and "Hide" to collapse.</p>
</Spoiler>`;

export const spoilerNoSpoilerCode = `import { Spoiler } from '@spteck/spfx-react-controls';

{/* When content fits within maxHeight, no toggle appears */}
<Spoiler maxHeight={200} showLabel="Show more" hideLabel="Hide">
  <p>Short content that fits within 200px — no spoiler toggle needed.</p>
</Spoiler>`;

export const spoilerTransitionCode = `import { Spoiler } from '@spteck/spfx-react-controls';

<Spoiler maxHeight={60} showLabel="Expand" hideLabel="Collapse" transitionDuration={500}>
  <p>Custom 500ms transition for a slower, smoother reveal.</p>
  <p>Adjust transitionDuration to control the animation speed.</p>
  <p>Set to 0 to disable animation entirely.</p>
</Spoiler>`;

export const spoilerControlledCode = `import { Spoiler } from '@spteck/spfx-react-controls';
import { useState } from 'react';

const [expanded, setExpanded] = useState(false);

<Spoiler
  maxHeight={60}
  showLabel="Show details"
  hideLabel="Hide details"
  expanded={expanded}
  onExpandedChange={setExpanded}
>
  <p>Controlled mode — state is managed externally.</p>
  <p>Use expanded + onExpandedChange for full control.</p>
</Spoiler>`;

export const spoilerDefaultExpandedCode = `import { Spoiler } from '@spteck/spfx-react-controls';

<Spoiler maxHeight={60} showLabel="Show more" hideLabel="Hide" defaultExpanded>
  <p>This content starts expanded by default.</p>
  <p>The user can click "Hide" to collapse it.</p>
  <p>Use defaultExpanded for content that should be visible initially.</p>
</Spoiler>`;

export const spoilerNoAnimationCode = `import { Spoiler } from '@spteck/spfx-react-controls';

<Spoiler maxHeight={60} showLabel="Show" hideLabel="Hide" transitionDuration={0}>
  <p>Instant toggle with no transition animation.</p>
  <p>Set transitionDuration={0} for immediate expand/collapse.</p>
</Spoiler>`;
