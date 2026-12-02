/*     Accordion Showcase — Code Samples     */

export const accordionBasicCode = `import {
  Accordion,
  AccordionItem,
  AccordionItemHeading,
  AccordionItemButton,
  AccordionItemPanel,
} from '@spteck/spfx-react-controls';

<Accordion>
  <AccordionItem>
    <AccordionItemHeading>
      <AccordionItemButton>What is SPFx React Controls?</AccordionItemButton>
    </AccordionItemHeading>
    <AccordionItemPanel>
      <p>A Fluent UI 9 component library for SharePoint Framework.</p>
    </AccordionItemPanel>
  </AccordionItem>
  <AccordionItem>
    <AccordionItemHeading>
      <AccordionItemButton>Is it accessible?</AccordionItemButton>
    </AccordionItemHeading>
    <AccordionItemPanel>
      <p>Yes — WAI-ARIA accordion semantics with full keyboard support.</p>
    </AccordionItemPanel>
  </AccordionItem>
</Accordion>`;

export const accordionMultipleCode = `import { Accordion, AccordionItem, AccordionItemHeading, AccordionItemButton, AccordionItemPanel } from '@spteck/spfx-react-controls';

{/* allowMultipleExpanded keeps previously opened items open */}
<Accordion allowMultipleExpanded>
  <AccordionItem>
    <AccordionItemHeading>
      <AccordionItemButton>First section</AccordionItemButton>
    </AccordionItemHeading>
    <AccordionItemPanel><p>Stays open when another item expands.</p></AccordionItemPanel>
  </AccordionItem>
  <AccordionItem>
    <AccordionItemHeading>
      <AccordionItemButton>Second section</AccordionItemButton>
    </AccordionItemHeading>
    <AccordionItemPanel><p>Both can be expanded at the same time.</p></AccordionItemPanel>
  </AccordionItem>
</Accordion>`;

export const accordionPreExpandedCode = `import { Accordion, AccordionItem, AccordionItemHeading, AccordionItemButton, AccordionItemPanel } from '@spteck/spfx-react-controls';

{/* preExpanded is read on mount only */}
<Accordion preExpanded={['getting-started']} allowZeroExpanded>
  <AccordionItem uuid="getting-started">
    <AccordionItemHeading>
      <AccordionItemButton>Getting started</AccordionItemButton>
    </AccordionItemHeading>
    <AccordionItemPanel><p>Expanded by default.</p></AccordionItemPanel>
  </AccordionItem>
  <AccordionItem uuid="advanced">
    <AccordionItemHeading>
      <AccordionItemButton>Advanced</AccordionItemButton>
    </AccordionItemHeading>
    <AccordionItemPanel><p>Collapsed by default.</p></AccordionItemPanel>
  </AccordionItem>
</Accordion>`;

export const accordionControlledCode = `import { Accordion, AccordionItem, AccordionItemHeading, AccordionItemButton, AccordionItemPanel } from '@spteck/spfx-react-controls';
import { useState } from 'react';

const [expanded, setExpanded] = useState<string[]>([]);

<Accordion
  allowMultipleExpanded
  allowZeroExpanded
  onChange={setExpanded}
>
  <AccordionItem uuid="a">
    <AccordionItemHeading>
      <AccordionItemButton>Section A</AccordionItemButton>
    </AccordionItemHeading>
    <AccordionItemPanel><p>onChange reports the expanded uuids.</p></AccordionItemPanel>
  </AccordionItem>
</Accordion>

<p>Expanded: {expanded.join(', ') || 'none'}</p>`;

export const accordionAppearanceCode = `import { Accordion, AccordionItem, AccordionItemHeading, AccordionItemButton, AccordionItemPanel } from '@spteck/spfx-react-controls';

{/* appearance: 'card' (default) or 'subtle' */}
<Accordion appearance="subtle" size="small">
  <AccordionItem>
    <AccordionItemHeading>
      <AccordionItemButton>Borderless, compact</AccordionItemButton>
    </AccordionItemHeading>
    <AccordionItemPanel><p>Subtle appearance with small density.</p></AccordionItemPanel>
  </AccordionItem>
</Accordion>`;

export const accordionStateCode = `import {
  Accordion,
  AccordionItem,
  AccordionItemHeading,
  AccordionItemButton,
  AccordionItemPanel,
  AccordionItemState,
} from '@spteck/spfx-react-controls';

<Accordion allowZeroExpanded>
  <AccordionItem>
    <AccordionItemHeading>
      <AccordionItemButton>
        <AccordionItemState>
          {({ expanded }) => (expanded ? 'Collapse me' : 'Expand me')}
        </AccordionItemState>
      </AccordionItemButton>
    </AccordionItemHeading>
    <AccordionItemPanel><p>Render prop drives the button label.</p></AccordionItemPanel>
  </AccordionItem>
</Accordion>`;

export const accordionDisabledCode = `import { Accordion, AccordionItem, AccordionItemHeading, AccordionItemButton, AccordionItemPanel } from '@spteck/spfx-react-controls';

{/* disabled on the root disables every item */}
<Accordion disabled>
  <AccordionItem>
    <AccordionItemHeading>
      <AccordionItemButton>Unavailable</AccordionItemButton>
    </AccordionItemHeading>
    <AccordionItemPanel><p>Cannot be expanded.</p></AccordionItemPanel>
  </AccordionItem>
</Accordion>`;
