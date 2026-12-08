import React from 'react';
import { RouteError } from '../ui/FeedbackStates';

interface State {
  hasError: boolean;
  message: string;
}

export class RouteErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <RouteError
          title="Something went wrong on this screen"
          message={this.state.message || 'An unexpected rendering error occurred.'}
          onRetry={() => this.setState({ hasError: false, message: '' })}
        />
      );
    }
    return this.props.children;
  }
}
