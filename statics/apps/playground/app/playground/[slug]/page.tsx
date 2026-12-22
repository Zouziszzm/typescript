import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getAllComponents, getComponentBySlug } from "@/lib/registry";
import { getServerComponent } from "@/lib/component-loader";
import { ClientPreview } from "@/components/playground/ClientPreview";
import { DownloadButton } from "@/components/playground/DownloadButton";
import { PreviewFrame } from "@/components/playground/PreviewFrame";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const components = getAllComponents();
  return components.map((c) => ({
    slug: c.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const comp = getComponentBySlug(slug);
  if (!comp) {
    return { title: "NOT FOUND — STATICS" };
  }
  return {
    title: `${comp.title.toUpperCase()} — STATICS`,
    description: comp.description,
  };
}

const FULL_PAGE_SHOWCASE_SLUGS = new Set(["project-archive-showcase"]);

export default async function ComponentPreviewPage({ params }: PageProps) {
  const { slug } = await params;
  const metadata = getComponentBySlug(slug);

  if (!metadata) {
    notFound();
  }

  const renderingMode: "client" | "server" =
    metadata.compatibility.rendering?.[0] || "server";

  let serverComponentElement: React.ReactNode = null;
  if (renderingMode === "server") {
    const ServerComponent = await getServerComponent(slug);
    if (ServerComponent) {
      serverComponentElement = <ServerComponent />;
    } else {
      serverComponentElement = (
        <div className="p-4 text-xs font-mono text-red-600">
          Failed to load server component: {slug}
        </div>
      );
    }
  }

  if (metadata.category === "full-cop" || metadata.category === "three-d") {
    if (
      metadata.slug === "edge-stagger-nav" ||
      metadata.slug === "build-contact-footer"
    ) {
      return (
        <div
          className={`fixed inset-0 z-10 h-screen w-screen overflow-y-auto ${metadata.slug === "build-contact-footer" ? "bg-[#f4f4f2]" : "bg-[#fbf9f5]"
            }`}
        >
          <PreviewFrame
            title={metadata.title}
            slug={metadata.slug}
            rendering={renderingMode}
          >
            <ClientPreview slug={metadata.slug} />
          </PreviewFrame>

          {/* Floating back + download bar at bottom-left / bottom-right */}
          <nav className="pointer-events-auto fixed bottom-5 left-4 z-50 flex items-center gap-4 text-[11px] tracking-widest uppercase font-mono sm:left-6 lg:left-8">
            <Link
              href="/playground"
              className="text-[#73706b] hover:text-[#141414] transition-colors"
            >
              ← BACK / {metadata.slug.toUpperCase()}
            </Link>
            <span className="text-[#a39e95]">
              / {metadata.category.toUpperCase()}
            </span>
          </nav>

          {metadata.downloadable && (
            <div className="pointer-events-auto fixed bottom-4 right-4 z-50 sm:right-6 lg:right-8">
              <DownloadButton slug={metadata.slug} />
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="fixed inset-0 z-10 h-screen w-screen overflow-hidden bg-[#f5f2eb]">
        {/* Full-screen interactive component */}
        <PreviewFrame
          title={metadata.title}
          slug={metadata.slug}
          rendering={renderingMode}
        >
          {renderingMode === "client" ? (
            <ClientPreview slug={metadata.slug} />
          ) : (
            serverComponentElement
          )}
        </PreviewFrame>

        {/* Floating breadcrumb on top-left */}
        <nav className="pointer-events-auto absolute top-5 left-4 z-50 flex items-center gap-4 text-[11px] tracking-widest uppercase font-mono sm:left-6 lg:left-8">
          <Link
            href="/playground"
            className="text-[#73706b] hover:text-[#141414] transition-colors"
          >
            ← BACK / {metadata.slug.toUpperCase()}
          </Link>
          <span className="text-[#a39e95]">
            / {metadata.category.toUpperCase()}
          </span>
        </nav>

        {/* Download button positioned on top-right */}
        {metadata.downloadable && (
          <div className="pointer-events-auto absolute top-5 right-4 z-50 sm:right-6 lg:right-8">
            <DownloadButton slug={metadata.slug} />
          </div>
        )}
      </div>
    );
  }

  if (metadata.category === "layout") {
    if (
      metadata.slug === "edge-stagger-nav" ||
      metadata.slug === "build-contact-footer"
    ) {
      return (
        <div
          className={`fixed inset-0 z-10 h-screen w-screen overflow-y-auto ${metadata.slug === "build-contact-footer" ? "bg-[#f4f4f2]" : "bg-[#fbf9f5]"
            }`}
        >
          <PreviewFrame
            title={metadata.title}
            slug={metadata.slug}
            rendering={renderingMode}
          >
            <ClientPreview slug={metadata.slug} />
          </PreviewFrame>

          {/* Floating back + download bar at bottom-left / bottom-right */}
          <nav className="pointer-events-auto fixed bottom-5 left-4 z-50 flex items-center gap-4 text-[11px] tracking-widest uppercase font-mono sm:left-6 lg:left-8">
            <Link
              href="/playground"
              className="text-[#73706b] hover:text-[#141414] transition-colors"
            >
              ← BACK / {metadata.slug.toUpperCase()}
            </Link>
            <span className="text-[#a39e95]">
              / {metadata.category.toUpperCase()}
            </span>
          </nav>

          {metadata.downloadable && (
            <div className="pointer-events-auto fixed bottom-4 right-4 z-50 sm:right-6 lg:right-8">
              <DownloadButton slug={metadata.slug} />
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="relative left-1/2 w-screen -translate-x-1/2 -my-12 sm:-my-20 min-h-screen bg-[#fbf9f5]">
        {/* Full-width top bar */}
        <nav className="flex items-center justify-between px-5 sm:px-8 py-5 text-[11px] tracking-widest uppercase font-mono border-b border-[#e8e4dc]">
          <Link
            href="/playground"
            className="text-[#73706b] hover:text-[#141414] transition-colors"
          >
            ← BACK / {metadata.slug.toUpperCase()}
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-[#a39e95]">
              / {metadata.category.toUpperCase()}
            </span>
            {metadata.downloadable && <DownloadButton slug={metadata.slug} />}
          </div>
        </nav>

        <PreviewFrame
          title={metadata.title}
          slug={metadata.slug}
          rendering={renderingMode}
        >
          {renderingMode === "client" ? (
            <ClientPreview slug={metadata.slug} />
          ) : (
            serverComponentElement
          )}
        </PreviewFrame>
      </div>
    );
  }

  if (
    metadata.slug === "edge-stagger-nav" ||
    metadata.slug === "hairline-progress-preloader" ||
    metadata.slug === "build-contact-footer" ||
    metadata.slug === "band-wipe-transition"
  ) {
    return (
      <div
        className={`fixed inset-0 z-10 h-screen w-screen overflow-y-auto ${metadata.slug === "build-contact-footer" ? "bg-[#f4f4f2]" : "bg-[#fbf9f5]"
          }`}
      >
        <PreviewFrame
          title={metadata.title}
          slug={metadata.slug}
          rendering={renderingMode}
        >
          <ClientPreview slug={metadata.slug} />
        </PreviewFrame>

        {/* Floating back + download bar at bottom-left / bottom-right */}
        <nav className="pointer-events-auto fixed bottom-5 left-4 z-50 flex items-center gap-4 text-[11px] tracking-widest uppercase font-mono sm:left-6 lg:left-8">
          <Link
            href="/playground"
            className="text-[#73706b] hover:text-[#141414] transition-colors"
          >
            ← BACK / {metadata.slug.toUpperCase()}
          </Link>
          <span className="text-[#a39e95]">
            / {metadata.category.toUpperCase()}
          </span>
        </nav>

        {metadata.downloadable && (
          <div className="pointer-events-auto fixed bottom-4 right-4 z-50 sm:right-6 lg:right-8">
            <DownloadButton slug={metadata.slug} />
          </div>
        )}
      </div>
    );
  }

  if (
    metadata.category === "showcase" &&
    FULL_PAGE_SHOWCASE_SLUGS.has(metadata.slug)
  ) {
    return (
      <div className="relative ml-[calc(50%-50vw)] w-screen -my-12 sm:-my-20 min-h-screen bg-black text-white">
        {/* Top bar integrated seamlessly into the page */}
        <div className="px-4 sm:px-6 lg:px-8 pt-6 pb-4 space-y-5">
          <nav className="flex items-center justify-between text-[11px] tracking-widest uppercase font-mono">
            <Link
              href="/playground"
              className="text-white/60 hover:text-white transition-colors"
            >
              ← BACK / {metadata.slug.toUpperCase()}
            </Link>
            <div className="flex items-center gap-4">
              <span className="text-white/45">
                / {metadata.category.toUpperCase()}
              </span>
              {metadata.downloadable && (
                <DownloadButton slug={metadata.slug} className="text-white" />
              )}
            </div>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <h1 className="text-xl sm:text-2xl font-light uppercase tracking-tight text-white">
                {metadata.title}
              </h1>
              <p className="text-xs sm:text-sm text-white/55 leading-relaxed">
                {metadata.description}
              </p>
            </div>
          </div>
        </div>

        {/* Full-page Live Preview (directly part of the page flow) */}
        <PreviewFrame
          title={metadata.title}
          slug={metadata.slug}
          rendering={renderingMode}
        >
          {renderingMode === "client" ? (
            <ClientPreview slug={metadata.slug} />
          ) : (
            serverComponentElement
          )}
        </PreviewFrame>
      </div>
    );
  }

  return (
    <div className={`space-y-10 ${metadata.category === "nav" ? "pt-12" : ""}`}>
      {/* Brutalist Breadcrumb Header */}
      <nav className="relative z-50 flex items-center justify-between text-xs tracking-widest uppercase font-mono pb-6 border-b border-[#e8e4dc]">
        <Link
          href="/playground"
          className="text-[#73706b] hover:text-[#141414] transition-colors"
        >
          ← BACK / {metadata.slug.toUpperCase()}
        </Link>
        <span className="text-[#a39e95]">
          / {metadata.category.toUpperCase()}
        </span>
      </nav>

      {/* Component Title & Summary */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="relative z-10 space-y-2">
          <h1 className="text-3xl sm:text-5xl font-light uppercase tracking-tight text-[#141414]">
            {metadata.title}
          </h1>
          <p className="text-sm text-[#73706b] max-w-2xl leading-relaxed">
            {metadata.description}
          </p>
        </div>

        {metadata.downloadable && (
          <div className="relative z-50">
            <DownloadButton slug={metadata.slug} />
          </div>
        )}
      </div>

      {/* Live Preview Canvas */}
      <PreviewFrame
        title={metadata.title}
        slug={metadata.slug}
        rendering={renderingMode}
      >
        {renderingMode === "client" ? (
          <ClientPreview slug={metadata.slug} />
        ) : (
          serverComponentElement
        )}
      </PreviewFrame>
    </div>
  );
}
