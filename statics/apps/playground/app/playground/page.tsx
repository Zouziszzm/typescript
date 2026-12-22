import React from "react";
import Link from "next/link";
import { TransitionComponentLink } from "@/components/playground/PageTransitionProvider";
import { getCategoriesWithComponents } from "@/lib/registry";

export const metadata = {
  title: "STATIC'S COMPS",
  description: "Curated motion and 3D components",
};

export default function PlaygroundIndexPage() {
  const categoryGroups = getCategoriesWithComponents().filter(
    ({ components }) => components.length > 0
  );
  const totalComponents = categoryGroups.reduce(
    (sum, group) => sum + group.components.length,
    0
  );

  return (
    <div className="space-y-8">
      {/* Header in one line with total component count in slashed-zero monospace */}
      <header className="flex items-baseline justify-between gap-4 border-b border-[#e8e4dc] pb-5">
        <h1 className="text-4xl sm:text-6xl font-medium tracking-tight text-[#141414] uppercase leading-none">
          static&apos;s comps
        </h1>
        <span
          className="font-mono text-4xl sm:text-6xl font-medium tracking-tight text-[#141414] leading-none slashed-zero tabular-nums"
          style={{
            fontFamily:
              '"SF Mono", "JetBrains Mono", Menlo, Monaco, "Cascadia Mono", Consolas, monospace',
            fontVariantNumeric: "slashed-zero tabular-nums",
            fontFeatureSettings: '"zero" 1',
          }}
        >
          {totalComponents.toString().padStart(3, "0")}
        </span>
      </header>

      {/* Categories & Components List (Only non-empty categories) */}
      <div className="space-y-8">
        {categoryGroups.map(({ category, components }) => {
          return (
            <section key={category.id} className="space-y-2">
              <div className="flex items-center justify-between text-xs tracking-wider uppercase font-mono text-[#a39e95] pb-1">
                <span>{category.name}</span>
                <span>[{components.length.toString().padStart(2, "0")}]</span>
              </div>

              <div className="border-t border-[#e8e4dc] divide-y divide-[#e8e4dc]">
                {components.map((comp, index) => {
                  const numberStr = (index + 1).toString().padStart(2, "0");
                  const isPageTransition = category.id === "page-transition";
                  const rowContent = (
                    <>
                      <div className="text-sm font-mono text-[#a39e95] group-hover:text-[#141414] transition-colors">
                        {numberStr}
                      </div>
                      <div className="font-semibold text-lg sm:text-xl uppercase tracking-tight text-[#141414] group-hover:underline underline-offset-4 decoration-1">
                        {comp.title}
                      </div>
                    </>
                  );

                  return isPageTransition ? (
                    <TransitionComponentLink
                      key={comp.slug}
                      href={`/playground/${comp.slug}`}
                      slug={comp.slug}
                      className="group flex items-baseline gap-4 py-3.5 transition-colors"
                    >
                      {rowContent}
                    </TransitionComponentLink>
                  ) : (
                    <Link
                      key={comp.slug}
                      href={`/playground/${comp.slug}`}
                      className="group flex items-baseline gap-4 py-3.5 transition-colors"
                    >
                      {rowContent}
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
