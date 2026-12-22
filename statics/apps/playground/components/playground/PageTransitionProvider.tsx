'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(CustomEase);

const CURTAIN_EASE_ID = 'playgroundCurtainEase';

function ensureCurtainEase() {
  if (!CustomEase.get(CURTAIN_EASE_ID)) {
    CustomEase.create(CURTAIN_EASE_ID, 'M0,0 C0.496,0.004 0,1 1,1');
  }
  return CURTAIN_EASE_ID;
}

interface PageTransitionContextValue {
  navigateWithTransition: (href: string, slug: string) => void;
  isTransitioning: boolean;
}

const PageTransitionContext = createContext<PageTransitionContextValue | null>(null);

export function usePageTransition() {
  return useContext(PageTransitionContext);
}

export function PageTransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const pendingHrefRef = useRef<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const navigateWithTransition = useCallback(
    (href: string, _slug: string) => {
      if (isTransitioning || pathname === href) return;
      const curtain = curtainRef.current;
      const content = contentRef.current;
      if (!curtain) {
        router.push(href);
        return;
      }

      const ease = ensureCurtainEase();
      setIsTransitioning(true);
      pendingHrefRef.current = href;

      gsap.killTweensOf([curtain, content]);
      gsap.set(curtain, { yPercent: 100, autoAlpha: 1 });

      const tl = gsap.timeline({
        onComplete: () => {
          router.push(href);
        },
      });

      tl.to(curtain, {
        yPercent: 0,
        duration: 0.72,
        ease,
      });

      if (content) {
        tl.to(
          content,
          {
            y: -48,
            duration: 0.72,
            ease,
          },
          '<'
        );
      }
    },
    [isTransitioning, pathname, router]
  );

  // Reveal incoming page once Next.js route transition completes
  useEffect(() => {
    if (!pendingHrefRef.current) return;
    if (pathname !== pendingHrefRef.current) return;

    pendingHrefRef.current = null;
    const curtain = curtainRef.current;
    const content = contentRef.current;
    if (!curtain) {
      setIsTransitioning(false);
      return;
    }

    const ease = ensureCurtainEase();
    if (content) {
      gsap.set(content, { clearProps: 'transform' });
    }

    requestAnimationFrame(() => {
      gsap.to(curtain, {
        yPercent: -100,
        duration: 0.78,
        ease,
        onComplete: () => {
          gsap.set(curtain, { autoAlpha: 0, yPercent: 100 });
          setIsTransitioning(false);
        },
      });
    });
  }, [pathname]);

  return (
    <PageTransitionContext.Provider value={{ navigateWithTransition, isTransitioning }}>
      <div ref={contentRef}>{children}</div>
      <div
        ref={curtainRef}
        aria-hidden="true"
        className="pointer-events-none invisible fixed inset-0 z-[9999] bg-[#121212] will-change-transform"
      />
    </PageTransitionContext.Provider>
  );
}

export function TransitionComponentLink({
  href,
  slug,
  className,
  children,
}: {
  href: string;
  slug: string;
  className?: string;
  children: React.ReactNode;
}) {
  const ctx = usePageTransition();

  return (
    <Link
      href={href}
      className={className}
      onClick={(e) => {
        if (!ctx || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        ctx.navigateWithTransition(href, slug);
      }}
    >
      {children}
    </Link>
  );
}
