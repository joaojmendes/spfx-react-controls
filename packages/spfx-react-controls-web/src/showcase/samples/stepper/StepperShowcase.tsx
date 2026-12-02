import React from 'react';
import { tokens, Body1, Text } from '@fluentui/react-components';
import {
  Person12Regular,
  Mail12Regular,
  Star12Regular,
  Checkmark12Regular,
} from '@fluentui/react-icons';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { Stack, Stepper } from '@spteck/spfx-react-controls';
import { stepperProps, stepperStepProps } from '../../data/componentProps';
import {
  stepperBasicCode,
  stepperIconsCode,
  stepperVerticalCode,
  stepperCompletedCode,
  stepperColorsCode,
  stepperSizesCode,
} from '../../data/stepperShowcaseCodeSamples';

export const StepperShowcase: React.FC = () => {
  const [basicActive, setBasicActive] = React.useState(1);
  const [completedActive, setCompletedActive] = React.useState(3);

  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Stepper"
        description="Display progress through a sequence of steps with active state tracking, custom icons, orientation options, and completed-state content."
      />

      {/* Basic with Click Navigation */}
      <ShowcaseSection
        title="Basic with Click Navigation"
        description="A simple horizontal stepper with labels, descriptions, and step content. Click a step to navigate."
        properties={stepperProps}
        code={stepperBasicCode}
      >
        <Stepper active={basicActive} onStepClick={setBasicActive}>
          <Stepper.Step label="Account" description="Create an account">
            <Body1>Step 1: Create your account credentials.</Body1>
          </Stepper.Step>
          <Stepper.Step label="Verify" description="Verify email">
            <Body1>Step 2: Verify your email address.</Body1>
          </Stepper.Step>
          <Stepper.Step label="Profile" description="Setup profile">
            <Body1>Step 3: Complete your profile information.</Body1>
          </Stepper.Step>
        </Stepper>
      </ShowcaseSection>

      {/* Custom Icons */}
      <ShowcaseSection
        title="Custom Icons"
        description="Replace step numbers with custom icons. Completed steps automatically show a checkmark."
        properties={stepperStepProps}
        code={stepperIconsCode}
      >
        <Stepper active={1} completedIcon={<Checkmark12Regular />}>
          <Stepper.Step label="Account" icon={<Person12Regular />} />
          <Stepper.Step label="Verify" icon={<Mail12Regular />} />
          <Stepper.Step label="Settings" icon={<Star12Regular />} />
        </Stepper>
      </ShowcaseSection>

      {/* Vertical Orientation */}
      <ShowcaseSection
        title="Vertical Orientation"
        description="Use orientation='vertical' for vertical step layout with step content displayed alongside."
        properties={stepperProps}
        code={stepperVerticalCode}
      >
        <Stepper active={1} orientation="vertical">
          <Stepper.Step label="Planning" description="Define project scope">
            <Body1>Define goals and milestones.</Body1>
          </Stepper.Step>
          <Stepper.Step label="Development" description="Build features">
            <Body1>Implement the core features.</Body1>
          </Stepper.Step>
          <Stepper.Step label="Testing" description="Quality assurance">
            <Body1>Run test suites and fix issues.</Body1>
          </Stepper.Step>
          <Stepper.Step label="Deployment" description="Go live">
            <Body1>Deploy to production.</Body1>
          </Stepper.Step>
        </Stepper>
      </ShowcaseSection>

      {/* Completed State */}
      <ShowcaseSection
        title="Completed State"
        description="When active exceeds the number of steps, Stepper.Completed content is displayed."
        properties={stepperProps}
        code={stepperCompletedCode}
      >
        <Stepper active={completedActive} onStepClick={setCompletedActive}>
          <Stepper.Step label="Cart" />
          <Stepper.Step label="Shipping" />
          <Stepper.Step label="Payment" />
          <Stepper.Completed>
            <Body1>All steps completed! Your order has been placed.</Body1>
          </Stepper.Completed>
        </Stepper>
      </ShowcaseSection>

      {/* Custom Colors */}
      <ShowcaseSection
        title="Custom Colors"
        description="Override the default brand color globally or per step."
        properties={stepperStepProps}
        code={stepperColorsCode}
      >
        <Stepper active={1} color={tokens.colorPaletteGreenForeground1}>
          <Stepper.Step label="Upload" description="Select files" />
          <Stepper.Step label="Process" description="Validate data" />
          <Stepper.Step
            label="Review"
            description="Approve results"
            color={tokens.colorPaletteYellowForeground1}
          />
        </Stepper>
      </ShowcaseSection>

      {/* Icon Sizes */}
      <ShowcaseSection
        title="Icon Sizes"
        description="Control the icon diameter with the iconSize prop."
        properties={stepperProps}
        code={stepperSizesCode}
      >
        <Stack direction="vertical" gap="xl">
          <Stack direction="vertical" gap="s">
            <Text weight="semibold">Small (26px)</Text>
            <Stepper active={1} iconSize={26}>
              <Stepper.Step label="Step 1" />
              <Stepper.Step label="Step 2" />
              <Stepper.Step label="Step 3" />
            </Stepper>
          </Stack>
          <Stack direction="vertical" gap="s">
            <Text weight="semibold">Default (34px)</Text>
            <Stepper active={1}>
              <Stepper.Step label="Step 1" />
              <Stepper.Step label="Step 2" />
              <Stepper.Step label="Step 3" />
            </Stepper>
          </Stack>
          <Stack direction="vertical" gap="s">
            <Text weight="semibold">Large (46px)</Text>
            <Stepper active={1} iconSize={46}>
              <Stepper.Step label="Step 1" />
              <Stepper.Step label="Step 2" />
              <Stepper.Step label="Step 3" />
            </Stepper>
          </Stack>
        </Stack>
      </ShowcaseSection>
    </Stack>
  );
};
