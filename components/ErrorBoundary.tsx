import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundary extends Component<Props, State> {
  // FIX: Removed `public` keyword. Class members are public by default.
  state: State = {
    hasError: false,
  };

  // FIX: Removed `public` keyword.
  static getDerivedStateFromError(_: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true };
  }

  // FIX: Removed `public` keyword.
  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  // FIX: Removed `public` keyword.
  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-light-bg dark:bg-dark-bg min-h-screen flex flex-col justify-center items-center p-4 text-light-text dark:text-dark-text text-center">
            <h1 className="text-3xl font-bold text-red-500">Oops! Something went wrong.</h1>
            <p className="mt-4 text-lg">An unexpected error occurred. Please refresh the page to continue.</p>
            <button
                onClick={() => window.location.reload()}
                className="mt-6 px-6 py-2 rounded-lg bg-light-accent dark:bg-dark-accent text-white dark:text-dark-bg font-semibold hover:opacity-90 transition-opacity"
            >
                Refresh
            </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
