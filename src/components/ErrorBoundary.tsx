import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

// React types are not installed in this project (react resolves as `any`),
// so we base the class on an `any`-typed Component to stay type-safe.
const BaseComponent: any = React.Component;

interface State { hasError: boolean; message: string; }

export default class ErrorBoundary extends BaseComponent {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, message: '' } as State;
  }
  static getDerivedStateFromError(error: any): State {
    return { hasError: true, message: (error && error.message) || 'Unexpected error' };
  }
  componentDidCatch(error: any) {
    if ((import.meta as any).env?.DEV) console.error('View crashed:', error);
  }
  reset = () => this.setState({ hasError: false, message: '' });
  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-lg mx-auto my-16 bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/50 rounded-2xl p-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/30 text-rose-500 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white">Something went wrong on this screen</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold mt-2">
            Your progress is safe. Try reloading this view.
          </p>
          <button
            onClick={this.reset}
            aria-label="Reload view"
            className="mt-5 inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2.5 rounded-lg text-xs cursor-pointer transition-all"
          >
            <RotateCcw className="w-4 h-4" /> Reload view
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
