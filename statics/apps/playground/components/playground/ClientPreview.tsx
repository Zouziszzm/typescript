"use client";

import React from "react";
import dynamic from "next/dynamic";
import { registryLoaders } from "@/lib/registry.generated";

function FallbackSpinner() {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-[#73706b]">
      <div className="w-6 h-6 border border-[#a39e95] border-t-[#141414] rounded-full animate-spin mb-3" />
      <span className="text-xs font-mono uppercase tracking-wider text-[#a39e95]">
        Loading component...
      </span>
    </div>
  );
}

// Statically initialize dynamic components outside of render
const clientComponentRegistry: Record<string, React.ComponentType<any>> = {};

for (const [slug, loader] of Object.entries(registryLoaders)) {
  clientComponentRegistry[slug] = dynamic(loader, {
    ssr: false,
    loading: FallbackSpinner,
  });
}

export function ClientPreview({ slug }: { slug: string }) {
  const Component = clientComponentRegistry[slug];

  if (!Component) {
    return (
      <div className="p-4 text-xs font-mono text-red-600">
        Component loader not found: {slug}
      </div>
    );
  }

  return <Component />;
}
