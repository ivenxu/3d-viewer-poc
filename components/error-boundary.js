"use client";

import { Component } from 'react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('3D Viewer Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="h-[600px] w-full rounded-xl border bg-red-50 flex items-center justify-center">
          <div className="text-center space-y-2">
            <h3 className="text-lg font-semibold text-red-800">3D Viewer Error</h3>
            <p className="text-red-600">
              Failed to load or display the 3D model. Please try a different file.
            </p>
            <button 
              onClick={() => this.setState({ hasError: false, error: null })}
              className="mt-2 px-4 py-2 bg-red-100 text-red-800 rounded hover:bg-red-200"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
