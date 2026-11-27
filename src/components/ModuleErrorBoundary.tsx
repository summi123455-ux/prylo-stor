import React from "react";

interface ModuleErrorBoundaryProps {
  sectionName: string;
  onResetRoute?: () => void;
  children: React.ReactNode;
}

interface ModuleErrorBoundaryState {
  hasError: boolean;
}

export class ModuleErrorBoundary extends React.Component<
  ModuleErrorBoundaryProps,
  ModuleErrorBoundaryState
> {
  constructor(props: ModuleErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ModuleErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-lg mx-auto px-4 py-10 text-center">
          <div className="rounded-2xl bg-[var(--prylo-card)] border border-[var(--prylo-border)] p-6 space-y-3">
            <h2 className="text-base font-extrabold text-[var(--prylo-text)]">
              Unable to load {this.props.sectionName}
            </h2>
            <p className="text-xs font-semibold text-[var(--prylo-text-muted)]">
              Other sections of Prylo remain safe and active.
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false });
                this.props.onResetRoute?.();
              }}
              className="px-4 py-2.5 rounded-xl bg-[var(--prylo-primary)] text-[var(--prylo-on-primary)] text-xs font-extrabold"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
