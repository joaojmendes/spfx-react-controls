import * as React from 'react';

export interface QRCodeErrorBoundaryProps {
  children: React.ReactNode;
  fallback: (error: Error) => React.ReactNode;
}

interface QRCodeErrorBoundaryState {
  error?: Error;
}

export class QRCodeErrorBoundary extends React.Component<
  QRCodeErrorBoundaryProps,
  QRCodeErrorBoundaryState
> {
  public state: QRCodeErrorBoundaryState = {};

  public static getDerivedStateFromError(error: Error): QRCodeErrorBoundaryState {
    return { error };
  }

  public render(): React.ReactNode {
    const { error } = this.state;
    return error ? this.props.fallback(error) : this.props.children;
  }
}
