import React from 'react';
import { RotateCcw, Home } from 'lucide-react';
import { BehoIcon } from '../../components/BehoBrand';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  onResetHome?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected rendering issue occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('beho UI recovery boundary caught:', error);
  }

  handleRetry = () => {
    if (
      this.state.errorMessage.includes('dynamically imported module') ||
      this.state.errorMessage.includes('Loading chunk')
    ) {
      window.location.reload();
      return;
    }
    this.setState({ hasError: false, errorMessage: '' });
  };

  handleGoHome = () => {
    this.setState({ hasError: false, errorMessage: '' });
    if (this.props.onResetHome) {
      this.props.onResetHome();
    } else {
      window.location.hash = '#home';
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] w-full flex items-center justify-center p-6 bg-[#f8f6f1] dark:bg-[#07090e] text-stone-900 dark:text-[#f1f3f7]">
          <div className="w-full max-w-md rounded-2xl bg-[#08090c] border border-[#d4af37]/35 p-6 text-center shadow-2xl">
            <div className="flex justify-center mb-3">
              <BehoIcon size={40} animatedGlow={true} />
            </div>
            <h2 className="text-base font-bold text-white font-['Outfit']">
              Something paused while loading this view
            </h2>
            <p className="mt-2 text-xs text-stone-600 dark:text-neutral-400 leading-relaxed">
              {this.state.errorMessage}
            </p>
            <div className="mt-5 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={this.handleRetry}
                className="min-h-[44px] px-4 rounded-xl gold-gradient-btn font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reload View</span>
              </button>
              <button
                type="button"
                onClick={this.handleGoHome}
                className="min-h-[44px] px-4 rounded-xl bg-stone-100 dark:bg-white/[0.06] hover:bg-stone-200 dark:hover:bg-white/[0.12] border border-stone-200 dark:border-white/15 text-xs font-semibold text-stone-800 dark:text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Home className="w-4 h-4 text-amber-700 dark:text-amber-400" />
                <span>Back Home</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
