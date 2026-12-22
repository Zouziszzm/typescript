"use client";

import React, { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallbackTitle?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Component preview error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="w-full p-8 border border-red-200 bg-red-50 text-red-900 rounded-none flex flex-col items-center justify-center text-center">
          <h3 className="text-base font-semibold uppercase tracking-tight text-red-800">
            {this.props.fallbackTitle || "Preview Render Error"}
          </h3>
          <p className="mt-2 text-xs font-mono text-red-600 max-w-lg break-words">
            {this.state.error?.message || "An unexpected error occurred while rendering."}
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, error: null })}
            className="group mt-5 inline-flex items-center gap-1 px-2 py-1 text-xs font-mono uppercase bg-transparent text-red-900 cursor-pointer"
          >
            <span
              aria-hidden="true"
              className="inline-block opacity-0 -translate-x-1.5 transition-all duration-200 ease-out group-hover:opacity-100 group-hover:translate-x-0"
            >
              [
            </span>
            <span>Retry Preview</span>
            <span
              aria-hidden="true"
              className="inline-block opacity-0 translate-x-1.5 transition-all duration-200 ease-out group-hover:opacity-100 group-hover:translate-x-0"
            >
              ]
            </span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
