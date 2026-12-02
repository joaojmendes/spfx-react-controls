import React, { useState } from 'react';
import { tokens } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import {
  Accordion,
  AccordionItem,
  AccordionItemHeading,
  AccordionItemButton,
  AccordionItemPanel,
  AccordionItemState,
  Stack,
  TypographyControl,
} from '@spteck/spfx-react-controls';
import {
  accordionProps,
  accordionItemProps,
  accordionHeadingProps,
  accordionButtonProps,
  accordionPanelProps,
  accordionStateProps,
} from '../../data/componentProps';
import {
  accordionBasicCode,
  accordionMultipleCode,
  accordionPreExpandedCode,
  accordionControlledCode,
  accordionAppearanceCode,
  accordionStateCode,
  accordionDisabledCode,
} from '../../data/accordionShowcaseCodeSamples';

const paragraphStyle: React.CSSProperties = {
  margin: 0,
  padding: `${tokens.spacingVerticalXS} 0`,
  color: tokens.colorNeutralForeground1,
  fontSize: tokens.fontSizeBase300,
  lineHeight: tokens.lineHeightBase300,
};

const accordionPropGroups = [
  { title: 'AccordionItem', properties: accordionItemProps },
  { title: 'AccordionItemHeading', properties: accordionHeadingProps },
  { title: 'AccordionItemButton', properties: accordionButtonProps },
  { title: 'AccordionItemPanel', properties: accordionPanelProps },
  { title: 'AccordionItemState', properties: accordionStateProps },
];

export const AccordionShowcase: React.FC = () => {
  const [expandedUuids, setExpandedUuids] = useState<string[]>([]);

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Accordion"
        description="WAI-ARIA compliant accordion with Fluent UI 2 styling, keyboard navigation and controlled or uncontrolled expansion."
      />

      {/* Basic */}
      <ShowcaseSection
        title="Basic"
        description="Single-expand accordion. Opening one item collapses the previously open one."
        properties={accordionProps}
        additionalProperties={accordionPropGroups}
        code={accordionBasicCode}
      >
        <Accordion>
          <AccordionItem>
            <AccordionItemHeading>
              <AccordionItemButton>What is SPFx React Controls?</AccordionItemButton>
            </AccordionItemHeading>
            <AccordionItemPanel>
              <p style={paragraphStyle}>
                A Fluent UI 9 component library for SharePoint Framework, providing layout primitives,
                data display grids, form inputs and navigation controls.
              </p>
            </AccordionItemPanel>
          </AccordionItem>
          <AccordionItem>
            <AccordionItemHeading>
              <AccordionItemButton>Is it accessible?</AccordionItemButton>
            </AccordionItemHeading>
            <AccordionItemPanel>
              <p style={paragraphStyle}>
                Yes. The control implements WAI-ARIA accordion semantics with proper heading levels,
                aria-expanded, aria-controls and full keyboard support.
              </p>
            </AccordionItemPanel>
          </AccordionItem>
          <AccordionItem>
            <AccordionItemHeading>
              <AccordionItemButton>Does it support theming?</AccordionItemButton>
            </AccordionItemHeading>
            <AccordionItemPanel>
              <p style={paragraphStyle}>
                Every visual value comes from Fluent UI design tokens, so the accordion follows the
                active theme automatically, including dark mode and high contrast.
              </p>
            </AccordionItemPanel>
          </AccordionItem>
        </Accordion>
      </ShowcaseSection>

      {/* Multiple expanded */}
      <ShowcaseSection
        title="Multiple Expanded"
        description="allowMultipleExpanded keeps previously opened items open."
        code={accordionMultipleCode}
      >
        <Accordion allowMultipleExpanded>
          <AccordionItem>
            <AccordionItemHeading>
              <AccordionItemButton>First section</AccordionItemButton>
            </AccordionItemHeading>
            <AccordionItemPanel>
              <p style={paragraphStyle}>Stays open when another item expands.</p>
            </AccordionItemPanel>
          </AccordionItem>
          <AccordionItem>
            <AccordionItemHeading>
              <AccordionItemButton>Second section</AccordionItemButton>
            </AccordionItemHeading>
            <AccordionItemPanel>
              <p style={paragraphStyle}>Both can be expanded at the same time.</p>
            </AccordionItemPanel>
          </AccordionItem>
          <AccordionItem>
            <AccordionItemHeading>
              <AccordionItemButton>Third section</AccordionItemButton>
            </AccordionItemHeading>
            <AccordionItemPanel>
              <p style={paragraphStyle}>Any number of items may be open.</p>
            </AccordionItemPanel>
          </AccordionItem>
        </Accordion>
      </ShowcaseSection>

      {/* Pre-expanded */}
      <ShowcaseSection
        title="Pre-expanded"
        description="preExpanded sets the initial open items. It is read on mount only."
        code={accordionPreExpandedCode}
      >
        <Accordion preExpanded={['getting-started']} allowZeroExpanded>
          <AccordionItem uuid="getting-started">
            <AccordionItemHeading>
              <AccordionItemButton>Getting started</AccordionItemButton>
            </AccordionItemHeading>
            <AccordionItemPanel>
              <p style={paragraphStyle}>Expanded by default because its uuid is in preExpanded.</p>
            </AccordionItemPanel>
          </AccordionItem>
          <AccordionItem uuid="advanced">
            <AccordionItemHeading>
              <AccordionItemButton>Advanced</AccordionItemButton>
            </AccordionItemHeading>
            <AccordionItemPanel>
              <p style={paragraphStyle}>Collapsed by default.</p>
            </AccordionItemPanel>
          </AccordionItem>
        </Accordion>
      </ShowcaseSection>

      {/* Controlled */}
      <ShowcaseSection
        title="Controlled"
        description="onChange reports the uuids of the currently expanded items."
        code={accordionControlledCode}
      >
        <Stack direction="vertical" gap="m">
          <Accordion allowMultipleExpanded allowZeroExpanded onChange={setExpandedUuids}>
            <AccordionItem uuid="a">
              <AccordionItemHeading>
                <AccordionItemButton>Section A</AccordionItemButton>
              </AccordionItemHeading>
              <AccordionItemPanel>
                <p style={paragraphStyle}>Toggle this item and watch the state below.</p>
              </AccordionItemPanel>
            </AccordionItem>
            <AccordionItem uuid="b">
              <AccordionItemHeading>
                <AccordionItemButton>Section B</AccordionItemButton>
              </AccordionItemHeading>
              <AccordionItemPanel>
                <p style={paragraphStyle}>Multiple items can be open at once.</p>
              </AccordionItemPanel>
            </AccordionItem>
          </Accordion>
          <TypographyControl fontSize="s" color={tokens.colorNeutralForeground3}>
            Expanded: {expandedUuids.length > 0 ? expandedUuids.join(', ') : 'none'}
          </TypographyControl>
        </Stack>
      </ShowcaseSection>

      {/* Appearance */}
      <ShowcaseSection
        title="Appearance & Size"
        description="appearance switches between card and subtle; size controls density."
        code={accordionAppearanceCode}
      >
        <Stack direction="vertical" gap="l">
          <Accordion appearance="subtle" size="small">
            <AccordionItem>
              <AccordionItemHeading>
                <AccordionItemButton>Subtle / small</AccordionItemButton>
              </AccordionItemHeading>
              <AccordionItemPanel>
                <p style={paragraphStyle}>Borderless list with compact spacing.</p>
              </AccordionItemPanel>
            </AccordionItem>
            <AccordionItem>
              <AccordionItemHeading>
                <AccordionItemButton>Second item</AccordionItemButton>
              </AccordionItemHeading>
              <AccordionItemPanel>
                <p style={paragraphStyle}>Density is driven by the size prop.</p>
              </AccordionItemPanel>
            </AccordionItem>
          </Accordion>
          <Accordion appearance="card" size="large">
            <AccordionItem>
              <AccordionItemHeading>
                <AccordionItemButton>Card / large</AccordionItemButton>
              </AccordionItemHeading>
              <AccordionItemPanel>
                <p style={paragraphStyle}>Bordered surface with generous spacing.</p>
              </AccordionItemPanel>
            </AccordionItem>
          </Accordion>
        </Stack>
      </ShowcaseSection>

      {/* Render prop */}
      <ShowcaseSection
        title="Item State Render Prop"
        description="AccordionItemState exposes expanded and disabled to its children."
        code={accordionStateCode}
      >
        <Accordion allowZeroExpanded>
          <AccordionItem>
            <AccordionItemHeading>
              <AccordionItemButton>
                <AccordionItemState>
                  {({ expanded }) => (expanded ? 'Collapse me' : 'Expand me')}
                </AccordionItemState>
              </AccordionItemButton>
            </AccordionItemHeading>
            <AccordionItemPanel>
              <p style={paragraphStyle}>The button label is driven by the render prop.</p>
            </AccordionItemPanel>
          </AccordionItem>
        </Accordion>
      </ShowcaseSection>

      {/* Disabled */}
      <ShowcaseSection
        title="Disabled"
        description="disabled on the root disables every item."
        code={accordionDisabledCode}
      >
        <Accordion disabled>
          <AccordionItem>
            <AccordionItemHeading>
              <AccordionItemButton>Unavailable section</AccordionItemButton>
            </AccordionItemHeading>
            <AccordionItemPanel>
              <p style={paragraphStyle}>This item cannot be expanded.</p>
            </AccordionItemPanel>
          </AccordionItem>
        </Accordion>
      </ShowcaseSection>
    </Stack>
  );
};
