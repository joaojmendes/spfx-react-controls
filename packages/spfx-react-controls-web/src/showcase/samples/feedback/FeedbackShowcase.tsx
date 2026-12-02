import React from 'react';
import { tokens, Badge } from '@fluentui/react-components';
import { PageHeader } from '../../components/PageHeader';
import { ShowcaseSection } from '../../components/ShowcaseSection';
import {
  renderSpinnerProps,
  showErrorProps,
  showMessageProps,
} from '../../data/componentProps';
import { Stack, TypographyControl } from '@spteck/spfx-react-controls';
import {
  ShowError,
  ShowMessage,
  RenderSpinner,
  EMessageType,
} from '@spteck/spfx-react-controls';
import {
  renderSpinnerCode,
  showErrorCode,
  showMessageCode,
} from '../../data/feedbackShowcaseCodeSamples';

export const FeedbackShowcase: React.FC = () => {
  return (
    <Stack direction="vertical" gap="l">
      <PageHeader
        title="Feedback"
        description="Components to communicate states to users — errors, messages, and loading spinners."
      />

      {/* RenderSpinner */}
      <ShowcaseSection
        title="RenderSpinner"
        description="Centered Fluent UI Spinner with configurable size and label."
        properties={renderSpinnerProps}
        code={renderSpinnerCode}
      >
        <Stack direction="horizontal" gap="xxl" alignItems="center">
          <RenderSpinner size="large" label="Loading data..." />
          <RenderSpinner size="small" label="Please wait" labelPosition="below" />
          <RenderSpinner size="extra-small" />
        </Stack>
      </ShowcaseSection>

      {/* ShowError */}
      <ShowcaseSection
        title="ShowError"
        description="Displays an error message with optional title."
        properties={showErrorProps}
        code={showErrorCode}
      >
        <Stack direction="vertical" style={{ maxWidth: 500 }}>
          <ShowError
            message="Failed to load user data. Please try again later."
            title="Error"
          />
        </Stack>
      </ShowcaseSection>

      {/* ShowMessage */}
      <ShowcaseSection
        title="ShowMessage"
        description="Displays typed messages — info, warning, error, success, and more."
        properties={showMessageProps}
        code={showMessageCode}
      >
        <Stack direction="vertical" gap="m" style={{ maxWidth: 500 }}>
          <ShowMessage messageType={EMessageType.INFO} message="Deployment completed successfully." />
          <ShowMessage messageType={EMessageType.SUCCESS} message="Your API key expires in 3 days." />
          <ShowMessage messageType={EMessageType.ERROR} message="Connection to the server was lost." />
        </Stack>
      </ShowcaseSection>

    </Stack>
  );
};
