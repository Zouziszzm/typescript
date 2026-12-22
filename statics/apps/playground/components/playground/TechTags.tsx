import React from "react";
import type { ComponentCompatibility } from "@/lib/registry";

const TECH_LABELS: Record<string, string> = {
  react: "React",
  next: "Next.js",
  vue: "Vue",
  svelte: "Svelte",
  three: "Three.js",
  webgl: "WebGL",
  canvas: "Canvas",
  svg: "SVG",
  tailwind: "Tailwind CSS",
  css: "CSS",
  "css-modules": "CSS Modules",
  "styled-components": "Styled Components",
  emotion: "Emotion",
  "css-in-js": "CSS-in-JS",
  "react-three-fiber": "React Three Fiber",
  gsap: "GSAP",
  "framer-motion": "Framer Motion",
  "web-animations": "Web Animations",
};

export function deriveTechTags(compatibility: ComponentCompatibility): string[] {
  const tags: string[] = [];
  const add = (token: string) => {
    if (!token || token === "dom" || token === "none") return;
    const label = TECH_LABELS[token] || token;
    if (!tags.includes(label)) {
      tags.push(label);
    }
  };

  compatibility.framework?.forEach(add);
  compatibility.renderer?.forEach(add);
  compatibility.styling?.forEach(add);
  compatibility.animation?.forEach(add);

  return tags;
}

export function TechTags({
  compatibility,
  className = "",
}: {
  compatibility: ComponentCompatibility;
  className?: string;
}) {
  const tags = deriveTechTags(compatibility);

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {tags.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-800 text-sky-300 border border-slate-700/60"
        >
          {tag}
        </span>
      ))}
    </div>
  );
}

