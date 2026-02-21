"use client";

import { Component, type ReactNode } from "react";
import Link from "next/link";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorFallback extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-8 text-slate-100">
          <h1 className="text-xl font-semibold text-red-400 mb-2">
            Something went wrong
          </h1>
          <p className="text-slate-400 text-sm mb-6 max-w-md text-center">
            {this.state.error?.message ?? "An error occurred loading the Live AI Demo."}
          </p>
          <Link
            href="/"
            className="text-emerald-400 hover:text-emerald-300 text-sm font-medium"
          >
            ← Back to home
          </Link>
        </div>
      );
    }
    return this.props.children;
  }
}
