export const stepperBasicCode = `import React from 'react';
import { Stepper, Stack } from '@spteck/spfx-react-controls';
import { Body1 } from '@fluentui/react-components';

const [active, setActive] = React.useState(1);

<Stepper active={active} onStepClick={setActive}>
  <Stepper.Step label="Account" description="Create an account">
    <Body1>Step 1: Create your account credentials.</Body1>
  </Stepper.Step>
  <Stepper.Step label="Verify" description="Verify email">
    <Body1>Step 2: Verify your email address.</Body1>
  </Stepper.Step>
  <Stepper.Step label="Profile" description="Setup profile">
    <Body1>Step 3: Complete your profile information.</Body1>
  </Stepper.Step>
</Stepper>`;

export const stepperIconsCode = `import React from 'react';
import { Stepper } from '@spteck/spfx-react-controls';
import { Body1 } from '@fluentui/react-components';
import {
  Person12Regular,
  Mail12Regular,
  Star12Regular,
  Checkmark12Regular,
} from '@fluentui/react-icons';

<Stepper
  active={1}
  onStepClick={setActive}
  completedIcon={<Checkmark12Regular />}
>
  <Stepper.Step
    label="Account"
    icon={<Person12Regular />}
  />
  <Stepper.Step
    label="Verify"
    icon={<Mail12Regular />}
  />
  <Stepper.Step
    label="Settings"
    icon={<Star12Regular />}
  />
</Stepper>`;

export const stepperVerticalCode = `import React from 'react';
import { Stepper } from '@spteck/spfx-react-controls';
import { Body1 } from '@fluentui/react-components';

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
</Stepper>`;

export const stepperCompletedCode = `import React from 'react';
import { Stepper } from '@spteck/spfx-react-controls';
import { Body1 } from '@fluentui/react-components';

const [active, setActive] = React.useState(3);

<Stepper active={active} onStepClick={setActive}>
  <Stepper.Step label="Cart" />
  <Stepper.Step label="Shipping" />
  <Stepper.Step label="Payment" />
  <Stepper.Completed>
    <Body1>All steps completed! Your order has been placed.</Body1>
  </Stepper.Completed>
</Stepper>`;

export const stepperColorsCode = `import React from 'react';
import { Stepper } from '@spteck/spfx-react-controls';
import { tokens } from '@fluentui/react-components';

<Stepper active={1} color={tokens.colorPaletteGreenForeground1}>
  <Stepper.Step label="Upload" description="Select files" />
  <Stepper.Step label="Process" description="Validate data" />
  <Stepper.Step
    label="Review"
    description="Approve results"
    color={tokens.colorPaletteYellowForeground1}
  />
</Stepper>`;

export const stepperSizesCode = `import React from 'react';
import { Stepper, Stack } from '@spteck/spfx-react-controls';
import { Text } from '@fluentui/react-components';

<Stack direction="vertical" gap="xl">
  <div>
    <Text weight="semibold">Small (26px)</Text>
    <Stepper active={1} iconSize={26}>
      <Stepper.Step label="Step 1" />
      <Stepper.Step label="Step 2" />
      <Stepper.Step label="Step 3" />
    </Stepper>
  </div>
  <div>
    <Text weight="semibold">Default (34px)</Text>
    <Stepper active={1}>
      <Stepper.Step label="Step 1" />
      <Stepper.Step label="Step 2" />
      <Stepper.Step label="Step 3" />
    </Stepper>
  </div>
  <div>
    <Text weight="semibold">Large (46px)</Text>
    <Stepper active={1} iconSize={46}>
      <Stepper.Step label="Step 1" />
      <Stepper.Step label="Step 2" />
      <Stepper.Step label="Step 3" />
    </Stepper>
  </div>
</Stack>`;
