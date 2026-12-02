import React, { Component, ReactNode } from 'react';
import { tokens } from '@fluentui/react-components';
import { WarningRegular } from '@fluentui/react-icons';
import { Stack, TypographyControl } from '@spteck/spfx-react-controls';

interface Props {
  children: ReactNode;
  fallbackMessage?: string;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <Stack
          direction="horizontal"
          gap="s"
          alignItems="center"
          padding="m"
          style={{
            borderRadius: 8,
            background: tokens.colorPaletteYellowBackground1,
            border: `1px solid ${tokens.colorPaletteYellowBorder1}`,
          }}
        >
          <WarningRegular style={{ fontSize: 20, color: tokens.colorPaletteYellowForeground1 }} />
          <TypographyControl color={tokens.colorNeutralForeground1}>
            {this.props.fallbackMessage ?? 'This component encountered a runtime error and could not render.'}
          </TypographyControl>
        </Stack>
      );
    }

    return this.props.children;
  }
}
