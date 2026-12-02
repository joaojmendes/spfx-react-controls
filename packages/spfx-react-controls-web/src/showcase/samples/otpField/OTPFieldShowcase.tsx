import React from 'react';
import { OTPField, Stack } from '@spteck/spfx-react-controls';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import { otpFieldBasicCode } from './OTPFieldShowcase.code';

const sampleProps = {
  "length": 6,
} satisfies React.ComponentProps<typeof OTPField>;

export const OTPFieldShowcase: React.FC = () => (
  <Stack direction="vertical" gap="l">
    <PageHeader
      title="OTPField"
      description="Interactive examples for the OTPField control."
    />
    <ShowcaseSection
      title="Basic"
      description="Basic OTPField usage."
      code={otpFieldBasicCode}
    >
      <OTPField {...sampleProps} />
    </ShowcaseSection>
  </Stack>
);
