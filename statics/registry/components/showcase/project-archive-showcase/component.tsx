'use client';

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { DEFAULT_ARCHIVE_PROJECTS } from './parts/data';
import type { ArchiveProject, ProjectArchiveShowcaseProps, ProjectMediaItem } from './parts/types';
import { runWebGLTransition, type RectBox, type WebGLPlaneTask } from './parts/webgl-transition';

interface GridFrame {
  id: string;
  slug: string;
  title: string | null;
  num: number;
  media: ProjectMediaItem;
}

interface CapturedFrame {
  id: string;
  slug: string;
  rect: RectBox;
  image: HTMLImageElement;
  media?: ProjectMediaItem;
}

export default function ProjectArchiveShowcase({
  projects = DEFAULT_ARCHIVE_PROJECTS,
  className = '',
}: ProjectArchiveShowcaseProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitioningSlug, setTransitioningSlug] = useState<string | null>(null);

  const pendingCapturedRef = useRef<CapturedFrame[]>([]);
  const pendingDirectionRef = useRef<'enter' | 'exit' | null>(null);
  const lastActiveSlugRef = useRef<string | null>(null);
  const cleanupWebGLRef = useRef<(() => void) | null>(null);

  const frames = useMemo<GridFrame[]>(() => {
    return projects.flatMap((project) =>
      project.media.map((media, idx) => ({
        id: media.id || `${project.slug}-${idx}`,
        slug: project.slug,
        title: idx === 0 ? project.title : null,
        num: idx + 1,
        media,
      }))
    );
  }, [projects]);

  const activeProject = useMemo<ArchiveProject | null>(
    () => projects.find((p) => p.slug === activeSlug) ?? null,
    [projects, activeSlug]
  );

  const handleOpenProject = useCallback(
    (slug: string) => {
      if (activeSlug || isTransitioning) return;
      const root = rootRef.current;
      if (!root) return;

      const captured: CapturedFrame[] = [];
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      const articleEls = root.querySelectorAll<HTMLElement>('[data-archive-card]');
      articleEls.forEach((card) => {
        const cardSlug = card.dataset.projectSlug;
        const frameId = card.dataset.frameId;
        const imgBox = card.querySelector<HTMLElement>('[data-flip-id]');
        const img = imgBox?.querySelector<HTMLImageElement>('img');
        if (!cardSlug || !frameId || !imgBox || !img) return;

        const rect = imgBox.getBoundingClientRect();
        const isVisible =
          rect.bottom > -40 &&
          rect.top < vh + 40 &&
          rect.right > 0 &&
          rect.left < vw;

        if (cardSlug === slug || isVisible) {
          const matched = frames.find((f) => f.id === frameId);
          captured.push({
            id: frameId,
            slug: cardSlug,
            rect: {
              left: rect.left,
              top: rect.top,
              width: rect.width,
              height: rect.height,
            },
            image: img,
            media: matched?.media,
          });
        }
      });

      pendingCapturedRef.current = captured;
      pendingDirectionRef.current = 'enter';
      lastActiveSlugRef.current = slug;
      setHoveredSlug(null);
      setTransitioningSlug(slug);
      setIsTransitioning(true);
      setActiveSlug(slug);
    },
    [activeSlug, isTransitioning, frames]
  );

  const handleCloseProject = useCallback(() => {
    if (!activeSlug || isTransitioning) return;
    const root = rootRef.current;
    if (!root) {
      setActiveSlug(null);
      return;
    }

    const captured: CapturedFrame[] = [];
    const mediaBoxes = root.querySelectorAll<HTMLElement>('[data-flip-id]');
    mediaBoxes.forEach((box) => {
      const id = box.dataset.flipId;
      const img = box.querySelector<HTMLImageElement>('img');
      if (!id || !img) return;
      const rect = box.getBoundingClientRect();
      const matched = frames.find((f) => f.id === id);
      captured.push({
        id,
        slug: activeSlug,
        rect: {
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        },
        image: img,
        media: matched?.media,
      });
    });

    pendingCapturedRef.current = captured;
    pendingDirectionRef.current = 'exit';
    lastActiveSlugRef.current = activeSlug;
    setTransitioningSlug(activeSlug);
    setIsTransitioning(true);
    setActiveSlug(null);
  }, [activeSlug, isTransitioning, frames]);

  useEffect(() => {
    if (!activeSlug) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCloseProject();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSlug, handleCloseProject]);

  useEffect(() => {
    return () => {
      cleanupWebGLRef.current?.();
    };
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const direction = pendingDirectionRef.current;
    if (!root || !direction) return;

    const captured = pendingCapturedRef.current;
    const targetSlug = lastActiveSlugRef.current;
    const vw = window.innerWidth;

    cleanupWebGLRef.current?.();

    if (direction === 'enter' && targetSlug) {
      window.scrollTo(0, 0);

      const targetBoxes = new Map<string, { rect: RectBox; el: HTMLElement }>();
      const detailBoxes = root.querySelectorAll<HTMLElement>('[data-flip-id]');
      detailBoxes.forEach((box) => {
        const id = box.dataset.flipId;
        if (!id) return;
        const r = box.getBoundingClientRect();
        targetBoxes.set(id, {
          el: box,
          rect: {
            left: r.left,
            top: r.top,
            width: r.width,
            height: r.height,
          },
        });
      });

      const exitCaptured = captured.filter((c) => c.slug !== targetSlug);
      const minExitLeft =
        exitCaptured.length > 0 ? Math.min(...exitCaptured.map((c) => c.rect.left)) : 0;
      const flyDist = vw - minExitLeft + 120;

      const tasks: WebGLPlaneTask[] = [];
      captured.forEach((item) => {
        if (item.slug === targetSlug) {
          const target = targetBoxes.get(item.id);
          if (target) {
            tasks.push({
              id: item.id,
              image: item.image,
              canvasSpec: item.media?.canvasSpec,
              aspectRatio: item.media?.aspectRatio,
              from: item.rect,
              to: target.rect,
              targetEl: target.el,
              exit: false,
            });
          }
        } else {
          tasks.push({
            id: item.id,
            image: item.image,
            canvasSpec: item.media?.canvasSpec,
            aspectRatio: item.media?.aspectRatio,
            from: item.rect,
            to: {
              ...item.rect,
              left: item.rect.left + flyDist,
            },
            exit: true,
          });
        }
      });

      let stopWebGL: (() => void) | null = null;
      if (canvas && tasks.length > 0) {
        stopWebGL = runWebGLTransition(canvas, tasks, () => {
          pendingDirectionRef.current = null;
          pendingCapturedRef.current = [];
          setIsTransitioning(false);
        });
        cleanupWebGLRef.current = stopWebGL;
      } else {
        setIsTransitioning(false);
      }

      const ctx = gsap.context(() => {
        // Staggered reveal for left-column case study info
        const revealEls = root.querySelectorAll<HTMLElement>('[data-detail-reveal]');
        if (revealEls.length > 0) {
          gsap.fromTo(
            revealEls,
            { y: 24, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.68,
              delay: 0.22,
              stagger: 0.055,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            }
          );
        }
      }, root);

      return () => {
        stopWebGL?.();
        ctx.revert();
      };
    } else if (direction === 'exit' && targetSlug) {
      const targetBoxes = new Map<string, { rect: RectBox; el: HTMLElement }>();
      const gridBoxes = root.querySelectorAll<HTMLElement>('[data-flip-id]');
      gridBoxes.forEach((box) => {
        const id = box.dataset.flipId;
        if (!id) return;
        const r = box.getBoundingClientRect();
        targetBoxes.set(id, {
          el: box,
          rect: {
            left: r.left,
            top: r.top,
            width: r.width,
            height: r.height,
          },
        });
      });

      const tasks: WebGLPlaneTask[] = [];
      captured.forEach((item) => {
        const target = targetBoxes.get(item.id);
        if (target) {
          tasks.push({
            id: item.id,
            image: item.image,
            canvasSpec: item.media?.canvasSpec,
            aspectRatio: item.media?.aspectRatio,
            from: item.rect,
            to: target.rect,
            targetEl: target.el,
            exit: false,
          });
        }
      });

      let stopWebGL: (() => void) | null = null;
      if (canvas && tasks.length > 0) {
        stopWebGL = runWebGLTransition(canvas, tasks, () => {
          pendingDirectionRef.current = null;
          pendingCapturedRef.current = [];
          setIsTransitioning(false);
        });
        cleanupWebGLRef.current = stopWebGL;
      } else {
        setIsTransitioning(false);
      }

      const ctx = gsap.context(() => {
        const otherCards = root.querySelectorAll<HTMLElement>(
          `[data-archive-card]:not([data-project-slug="${CSS.escape(targetSlug)}"])`
        );
        if (otherCards.length > 0) {
          gsap.fromTo(
            otherCards,
            { opacity: 0, x: 40 },
            {
              opacity: 1,
              x: 0,
              duration: 0.55,
              delay: 0.12,
              stagger: 0.008,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            }
          );
        }
      }, root);

      return () => {
        stopWebGL?.();
        ctx.revert();
      };
    }
  }, [activeSlug]);

  return (
    <div
      ref={rootRef}
      className={`relative w-full bg-black text-white selection:bg-white selection:text-black ${className}`}
    >
      {/* Full-viewport WebGL2 transition canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-30 h-screen w-screen ${
          isTransitioning ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Grid Archive View */}
      {!activeProject ? (
        <section
          aria-label="Project archive"
          className="w-full px-4 sm:px-6 lg:px-8 pt-6 pb-20"
        >
          <div
            className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-x-4 sm:gap-x-6 gap-y-16 sm:gap-y-24"
            onMouseLeave={() => setHoveredSlug(null)}
          >
            {frames.map((frame) => {
              const isDimmed = hoveredSlug !== null && frame.slug !== hoveredSlug;
              const isHiddenForWebGL =
                isTransitioning && frame.slug === transitioningSlug;

              return (
                <article
                  key={frame.id}
                  data-archive-card
                  data-project-slug={frame.slug}
                  data-frame-id={frame.id}
                  onClick={() => handleOpenProject(frame.slug)}
                  onMouseEnter={() => setHoveredSlug(frame.slug)}
                  onMouseLeave={() => setHoveredSlug(null)}
                  className={`group cursor-pointer transition-opacity duration-200 ease-out ${
                    isDimmed ? 'opacity-20' : 'opacity-100'
                  }`}
                >
                  <h2 className="mb-2.5 flex items-baseline justify-between gap-x-4 text-[12px] leading-none tracking-tight text-white/90">
                    <span className="truncate font-normal">
                      {frame.title ?? '\u00A0'}
                    </span>
                    <span className="ml-auto shrink-0 tabular-nums text-white/45">
                      {frame.num}
                    </span>
                  </h2>

                  <div
                    data-flip-id={frame.id}
                    className={`relative w-full overflow-hidden bg-neutral-900 ${
                      isHiddenForWebGL ? 'opacity-0' : 'opacity-100'
                    }`}
                    style={{ aspectRatio: String(frame.media.aspectRatio) }}
                  >
                    <img
                      src={frame.media.src}
                      alt={frame.media.alt}
                      loading="eager"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : (
        /* Project Detail View */
        <section
          aria-label={activeProject.title}
          className="w-full px-4 sm:px-6 lg:px-8 pt-6 pb-28"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-12 lg:gap-x-10 items-start">
            {/* Sticky Left Info Column */}
            <aside className="lg:col-span-5 lg:sticky lg:top-8 self-start space-y-8">
              <div className="flex items-start justify-between gap-6">
                <div className="overflow-hidden">
                  <h1
                    data-detail-reveal
                    className="text-2xl sm:text-4xl font-normal tracking-tight text-white"
                  >
                    {activeProject.title}
                  </h1>
                </div>

                {activeProject.liveUrl ? (
                  <a
                    data-detail-reveal
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 inline-flex items-center gap-1.5 text-xs tracking-tight text-white/80 hover:text-white transition-colors"
                  >
                    <span>See Live Site</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                ) : null}
              </div>

              <p
                data-detail-reveal
                className="max-w-lg text-sm sm:text-[15px] leading-relaxed text-white/65"
              >
                {activeProject.description}
              </p>

              <dl
                data-detail-reveal
                className="space-y-2.5 text-xs"
              >
                {activeProject.meta.map((row, idx) => (
                  <div
                    key={row.label}
                    className="grid grid-cols-12 gap-x-4 py-0.5"
                  >
                    <dt className="col-span-1 tabular-nums text-white/35">
                      {idx + 1}
                    </dt>
                    <dt className="col-span-3 text-white/50">
                      {row.label}
                    </dt>
                    <dd className="col-span-8 text-white/90">{row.value}</dd>
                  </div>
                ))}
              </dl>

              <div data-detail-reveal className="pt-4">
                <button
                  type="button"
                  onClick={handleCloseProject}
                  className="inline-flex items-center gap-1.5 text-xs tracking-tight text-white/60 hover:text-white transition-colors cursor-pointer"
                >
                  <span aria-hidden="true">←</span>
                  <span>Back</span>
                </button>
              </div>
            </aside>

            {/* Right Stacked Media Column */}
            <div className="lg:col-span-7 space-y-6 sm:space-y-10">
              {activeProject.media.map((item, idx) => (
                <figure key={item.id} className="w-full">
                  <div
                    data-flip-id={item.id}
                    className={`relative w-full overflow-hidden bg-neutral-900 ${
                      isTransitioning ? 'opacity-0' : 'opacity-100'
                    }`}
                    style={{ aspectRatio: String(item.aspectRatio) }}
                  >
                    <img
                      src={item.src}
                      alt={item.alt}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <figcaption className="mt-2 flex items-center justify-between text-[11px] text-white/40">
                    <span>{item.caption ?? item.alt}</span>
                    <span className="tabular-nums">
                      {String(idx + 1).padStart(2, '0')} /{' '}
                      {String(activeProject.media.length).padStart(2, '0')}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>

          {/* Floating Mobile / Quick Close Pill */}
          <button
            type="button"
            onClick={handleCloseProject}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 rounded-full bg-neutral-800/80 px-5 py-2.5 text-xs font-medium text-white backdrop-blur-lg border border-white/10 hover:bg-white hover:text-black transition-colors cursor-pointer lg:hidden"
          >
            Close
          </button>
        </section>
      )}
    </div>
  );
}
