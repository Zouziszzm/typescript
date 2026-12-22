---
title: Statics
subtext: Private registry of performant animation and motion components with a Next.js Playground.
order: 4
portfolioMode: summary
date: Nov 2026
stack: [Next.js, TypeScript, Tailwind CSS, React]
extent: [Develop]
contribution: Solo Developer
category: Personal
images:
  - https://raw.githubusercontent.com/Zouziszzm/typescript/main/statics/screenshots/01-playground-index.png
  - https://raw.githubusercontent.com/Zouziszzm/typescript/main/statics/screenshots/02-gooey-text-morph.png
---

# Statics

**Statics** is a private, GitHub-hosted repository and registry of performant animation and motion components (inspired by React Bits and Aceternity UI), paired with a Next.js Playground to preview, inspect, and test them.

---

## Repository Structure

```text
statics/
├── apps/
│   └── playground/              # Next.js App Router interactive preview application
│       ├── app/
│       │   ├── layout.tsx       # Root layout with responsive navigation
│       │   ├── page.tsx         # Redirects directly to /playground
│       │   ├── globals.css      # Tailwind v4 styles with registry source scanning
│       │   └── playground/
│       │       ├── page.tsx     # Registry index grouped by category
│       │       └── [slug]/
│       │           └── page.tsx # Dynamic preview & metadata page (SSG)
│       ├── components/
│       │   ├── layout/          # Navbar & header components
│       │   └── playground/      # PreviewFrame, ClientPreview, MetadataPanel, TechTags, ErrorBoundary
│       ├── lib/
│       │   ├── registry.ts      # Strongly-typed accessor utilities
│       │   ├── component-loader.ts # React Server Component lazy loader
│       │   └── registry.generated.ts # Auto-generated manifest (gitignored)
│       ├── next.config.ts       # Transpile & strict mode configuration
│       └── postcss.config.mjs   # Tailwind v4 PostCSS plugin
├── registry/                    # @statics/registry workspace package
│   ├── package.json             # Union of all runtime dependencies used across components
│   ├── categories.json          # Single source of truth for categories
│   └── components/              # Isolated animation components
│       ├── 3d/animated-globe/   # Three.js / React Three Fiber interactive globe
│       ├── text/text-reveal/    # Zero-dependency React Server Component text reveal
│       └── transitions/ ...     # Empty category placeholders with .gitkeep
├── catalogue/
│   └── catalogue.md             # Auto-generated YAML catalogue manifest (committed)
├── schemas/
│   └── component.schema.json    # JSON Schema (Draft 2020-12) defining component metadata
├── scripts/
│   ├── generate-registry.ts     # Generates apps/playground/lib/registry.generated.ts
│   ├── generate-catalogue.ts    # Generates catalogue/catalogue.md from registry
│   └── validate-registry.ts     # 9-rule strict validation suite
├── package.json                 # Workspace root scripts, engines, and pinned overrides
├── pnpm-workspace.yaml          # Monorepo configuration (apps/*, registry)
└── .gitignore                   # Ignores build artifacts, generated files, and private prompts
```

---

## Getting Started

### Prerequisites

- **Node.js**: `>= 20.0.0`
- **pnpm**: `>= 10.0.0` (using `pnpm@12.9.1`)

### Commands

| Command | Action |
| --- | --- |
| `pnpm install` | Installs dependencies with strict React 19 version pinning |
| `pnpm dev` | Regenerates the registry manifest and starts the Next.js dev server |
| `pnpm build` | Generates registry manifest, runs full validation, and builds production static pages |
| `pnpm lint` | Runs ESLint across the entire workspace (App Router & React 19 rules) |
| `pnpm validate` | Executes the 9-point strict registry validation test suite |
| `pnpm catalogue` | Regenerates `catalogue/catalogue.md` with deterministic YAML frontmatter |

---

## How to Add a New Component

Adding a component to the registry is completely self-contained. You only need to add a single folder under the appropriate category:

1. **Choose or verify category**: Ensure the category ID exists in `registry/categories.json`.
2. **Create folder**: `registry/components/<category>/<slug>/`.
3. **Add `component.tsx`**:
   - Default export required.
   - If interactive or using browser APIs / WebGL / hooks, place `"use client";` at the very top.
   - If static or CSS-driven, leave it as a React Server Component (no `"use client"`).
   - Scoped styles only: Tailwind utilities, CSS Modules (`*.module.css`), or uniquely prefixed class names.
   - No cross-component imports or imports from `apps/`.
4. **Add `registry.json`**:
   - Must conform to `schemas/component.schema.json`.
   - Declare all runtime dependencies in `dependencies.production`.
5. **Add `README.md`**:
   - Component overview, props table, usage snippet, dependencies, and implementation notes.
6. **Update dependencies** (if introducing new packages):
   - Add any new external runtime dependencies into `registry/package.json` (`dependencies`).
7. **Regenerate & Validate**:
   ```bash
   pnpm catalogue
   pnpm validate
   ```
   The playground will automatically generate the dynamic loader entry in `registry.generated.ts` before dev or build.

---

## Metadata and Catalogue Generation

1. **Registry Manifest (`scripts/generate-registry.ts`)**:
   - Scans all `registry/components/**/registry.json`.
   - Emits `apps/playground/lib/registry.generated.ts`, which maps component slugs directly to static dynamic `import()` calls.
   - Client components are loaded with `next/dynamic({ ssr: false })` inside the client wrapper.
   - Server components are loaded and rendered server-side via `getServerComponent()`.

2. **Catalogue Manifest (`scripts/generate-catalogue.ts`)**:
   - Produces `catalogue/catalogue.md` formatted with clean YAML frontmatter.
   - Groups components deterministically by category order from `registry/categories.json`.
   - Derives human-readable technology tags from the `compatibility` metadata object.

---

## Future CLI Specification

A future `@statics/cli` installer will consume `registry.json` manifests to install components into arbitrary consumer codebases:

- **`files`**: Identifies which files to fetch and copy into the target project (e.g. `components/statics/<slug>/...`).
- **`dependencies`**: Automatically installs declared production (`dependencies.production`) and dev dependencies using the consumer's detected package manager (`pnpm`, `npm`, `yarn`, `bun`).
- **`compatibility`**: Verifies whether the consumer project satisfies framework (e.g. React / Next.js) and styling requirements (e.g. Tailwind CSS).
- **`version`**: Supports semver version tracking and upgrade checks.


<!-- portfolio-jp
**Statics**は、React 19とNext.js App Routerで構築された、軽量で高パフォーマンスなアニメーション・モーションコンポーネントのレジストリ＆インタラクティブプレイグラウンドです。
-->
