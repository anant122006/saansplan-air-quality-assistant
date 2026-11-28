/**
 * @file ErrorBoundary.tsx
 * @description React Error Boundary component for WCAG 2.1 AA compliant graceful error recovery.
 * Catches render-time errors in descendant components and renders a user-friendly fallback UI.
 * Required by React best practices and WCAG 1.3.3 (Sensory Characteristics) & 4.1.3 (Status Messages).
 */
import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
  /** Optional custom fallback UI to render on error */
  fallback?: ReactNode;
  /** Optional error boundary scope name for debugging */
  name?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * ErrorBoundary wraps any subtree and prevents the whole app from crashing
 * when a render-time error occurs in a child component.
 *
 * @example
 * ```tsx
 * <ErrorBoundary name="TimelineSection">
 *   <TimelineComparison plan={plan} />
 * </ErrorBoundary>
 * ```
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  override componentDidCatch(_error: Error, errorInfo: ErrorInfo): void {
    this.setState({ errorInfo });
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  override render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div
          role="alert"
          aria-live="assertive"
          className="flex flex-col items-center justify-center gap-4 p-8 m-4 rounded-2xl bg-red-950/50 border border-red-800/60 text-center"
        >
          <AlertTriangle className="w-10 h-10 text-red-400" aria-hidden="true" />
          <div>
            <h2 className="text-base font-bold text-red-200 mb-1">
              {this.props.name ? `${this.props.name} failed to render` : 'Something went wrong'}
            </h2>
            <p className="text-sm text-red-300/80 max-w-sm">
              An unexpected error occurred in this section. The rest of the app is still usable.
              Your preferences have been saved locally.
            </p>
            {this.state.error && (
              <pre className="mt-3 text-left text-xs text-red-400/70 bg-red-950 rounded-lg p-3 max-w-md overflow-auto">
                {this.state.error.message}
              </pre>
            )}
          </div>
          <button
            onClick={this.handleReset}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-800/40 hover:bg-red-800/60 text-red-200 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-red-400"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
