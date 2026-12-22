import React from "react";
import { ErrorBoundary } from "./ErrorBoundary";

interface PreviewFrameProps {
  title: string;
  slug: string;
  rendering: "client" | "server";
  children: React.ReactNode;
}

export function PreviewFrame({
  title,
  children,
}: PreviewFrameProps) {
  return (
    <div className="w-full relative bg-transparent">
      <ErrorBoundary fallbackTitle={`Error rendering ${title}`}>
        {children}
      </ErrorBoundary>
    </div>
  );
}
