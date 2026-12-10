import React from 'react';
import { Sprout, AlertTriangle, RefreshCw, Home, LogIn } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('FarmConnect AI Error Boundary caught an error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  handleGoLogin = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.href = '/login';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-cream-100 flex items-center justify-center p-4 font-sans">
          <div className="max-w-lg w-full bg-white rounded-3xl p-8 border border-forest-100 shadow-card text-center space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-red-100 text-red-600 mx-auto flex items-center justify-center shadow-xs">
              <AlertTriangle className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-50 border border-forest-200 text-forest-800 text-xs font-bold">
                <Sprout className="w-3.5 h-3.5 text-fresh-600" />
                <span>FarmConnect AI • System Notice</span>
              </div>
              <h2 className="text-2xl font-black text-forest-900">
                Dashboard Rendering Interrupted
              </h2>
              <p className="text-sm text-stone-600">
                An unexpected interface issue prevented this view from loading completely. Your farm and labor records remain safe in the database.
              </p>
            </div>

            {this.state.error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-left text-xs font-mono text-red-700 overflow-x-auto max-h-32">
                <strong>Error:</strong> {this.state.error.toString()}
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                onClick={this.handleReset}
                className="w-full sm:w-auto px-5 py-2.5 bg-forest-800 hover:bg-forest-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Reload Dashboard</span>
              </button>
              <button
                onClick={this.handleGoLogin}
                className="w-full sm:w-auto px-5 py-2.5 bg-forest-50 hover:bg-forest-100 text-forest-800 rounded-xl text-xs font-bold border border-forest-200 transition-colors flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4 text-forest-700" />
                <span>Return to Login</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
