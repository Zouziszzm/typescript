import React from "react";
import type { ComponentMetadata } from "@/lib/registry";

export function MetadataPanel({ metadata }: { metadata: ComponentMetadata }) {
  const prodDeps = metadata.dependencies?.production || [];
  const devDeps = metadata.dependencies?.dev || [];
  const files = metadata.files || [];
  const rendering = metadata.compatibility?.rendering?.[0] || "server";

  const rows = [
    {
      num: "01",
      label: "SPECIFICATION",
      value: `v${metadata.version} — ${rendering.toUpperCase()} COMPONENT`,
    },
    {
      num: "02",
      label: "COMPATIBILITY",
      value: [
        metadata.compatibility.framework?.join(", "),
        metadata.compatibility.renderer?.join(", "),
        metadata.compatibility.styling?.join(", "),
        metadata.compatibility.animation?.join(", "),
      ]
        .filter(Boolean)
        .join(" / "),
    },
    {
      num: "03",
      label: "DEPENDENCIES",
      value:
        prodDeps.length > 0
          ? prodDeps.join(", ")
          : "Zero external runtime dependencies",
    },
    {
      num: "04",
      label: "SOURCE FILES",
      value: files.map((f) => f.path).join(", "),
    },
  ];

  return (
    <div className="space-y-4 pt-6">
      <div className="text-xs uppercase font-mono tracking-widest text-[#a39e95]">
        / Specifications
      </div>

      <div className="border-t border-[#e8e4dc] divide-y divide-[#e8e4dc]">
        {rows.map((row) => (
          <div
            key={row.num}
            className="grid grid-cols-1 sm:grid-cols-12 gap-3 py-5 items-baseline text-sm"
          >
            <div className="sm:col-span-1 font-mono text-[#a39e95] text-xs">
              {row.num}
            </div>
            <div className="sm:col-span-4 font-semibold uppercase tracking-tight text-[#141414]">
              {row.label}
            </div>
            <div className="sm:col-span-7 text-[#73706b] font-mono text-xs sm:text-sm leading-relaxed break-words">
              {row.value}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
