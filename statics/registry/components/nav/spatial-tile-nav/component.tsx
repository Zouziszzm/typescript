'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { DEFAULT_SPATIAL_NAV_CONFIG } from './parts/data';
import { HeaderBar } from './parts/header-bar';
import { PageMirrorView, TileCard } from './parts/icons';
import type { SpatialRouteId, SpatialTileNavConfig, SpatialTileNavProps } from './parts/types';

gsap.registerPlugin(CustomEase);

const SPATIAL_EASE = 'spatialEditorialEase';

function ensureSpatialEase() {
  if (!CustomEase.get(SPATIAL_EASE)) {
    CustomEase.create(SPATIAL_EASE, 'M0,0 C0.496,0.004 0,1 1,1');
  }
  return SPATIAL_EASE;
}

export default function SpatialTileNav({
  initialRoute = 'cases',
  activeRoute: controlledRoute,
  onRouteChange,
  config: configOverrides,
  className = '',
}: SpatialTileNavProps) {
  const config: SpatialTileNavConfig = useMemo(
    () => ({ ...DEFAULT_SPATIAL_NAV_CONFIG, ...configOverrides }),
    [configOverrides]
  );

  const [internalRoute, setInternalRoute] = useState<SpatialRouteId>(initialRoute);
  const activeRoute = controlledRoute !== undefined ? controlledRoute : internalRoute;

  const setActiveRoute = useCallback(
    (next: SpatialRouteId) => {
      if (controlledRoute === undefined) setInternalRoute(next);
      onRouteChange?.(next);
    },
    [controlledRoute, onRouteChange]
  );

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  const overlayRootRef = useRef<HTMLDivElement | null>(null);
  const casesCardRef = useRef<HTMLDivElement | null>(null);
  const aboutCardRef = useRef<HTMLDivElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const isAnimatingRef = useRef(false);

  const getCards = useCallback(() => {
    const activeEl = activeRoute === 'cases' ? casesCardRef.current : aboutCardRef.current;
    const siblingEl = activeRoute === 'cases' ? aboutCardRef.current : casesCardRef.current;
    const otherRoute: SpatialRouteId = activeRoute === 'cases' ? 'about' : 'cases';
    return { activeEl, siblingEl, otherRoute };
  }, [activeRoute]);

  useEffect(() => {
    ensureSpatialEase();
    const checkViewport = () => setIsMobileViewport(window.innerWidth < 768);
    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isMenuOpen]);

  const getRestXPercent = useCallback(
    (role: 'active' | 'sibling') => {
      if (isMobileViewport) return role === 'active' ? 6 : 66;
      return role === 'active' ? 4 : 48;
    },
    [isMobileViewport]
  );

  const animateMenuOpen = useCallback(() => {
    const overlayEl = overlayRootRef.current;
    const { activeEl, siblingEl } = getCards();
    if (!overlayEl || !activeEl || !siblingEl) return;

    const ease = ensureSpatialEase();
    isAnimatingRef.current = true;
    const dur = Math.max(config.transitionDuration, 0.75);
    const cutVal = isMobileViewport ? '72%' : `${config.cardCutPercent}%`;
    const scaleVal = isMobileViewport ? 0.72 : config.cardScale;

    gsap.killTweensOf([overlayEl, activeEl, siblingEl]);
    gsap.set(activeEl, { zIndex: 2 });
    gsap.set(siblingEl, { zIndex: 3 });
    gsap.set(overlayEl, { autoAlpha: 1, pointerEvents: 'auto' });

    const tl = gsap.timeline({
      onComplete: () => {
        isAnimatingRef.current = false;
      },
    });

    tl.fromTo(
      activeEl,
      { scale: 1, xPercent: 0, x: 0, '--cut': '100%', autoAlpha: 1, transformOrigin: 'left center' },
      {
        scale: scaleVal,
        xPercent: getRestXPercent('active'),
        x: 0,
        '--cut': cutVal,
        duration: dur,
        ease,
        transformOrigin: 'left center',
      },
      0
    );

    tl.fromTo(
      siblingEl,
      { xPercent: 105, x: 0, scale: scaleVal, '--cut': cutVal, autoAlpha: 1, transformOrigin: 'left center' },
      {
        xPercent: getRestXPercent('sibling'),
        x: 0,
        scale: scaleVal,
        '--cut': cutVal,
        duration: dur,
        ease,
        transformOrigin: 'left center',
      },
      0.04
    );
  }, [config.cardCutPercent, config.cardScale, config.transitionDuration, getCards, getRestXPercent, isMobileViewport]);

  const animateMenuClose = useCallback(
    (restoreFocus = false) => {
      const overlayEl = overlayRootRef.current;
      const { activeEl, siblingEl } = getCards();
      if (!overlayEl || !activeEl || !siblingEl) return;

      const ease = ensureSpatialEase();
      isAnimatingRef.current = true;
      const dur = Math.max(config.transitionDuration * 0.9, 0.65);

      gsap.killTweensOf([overlayEl, activeEl, siblingEl]);

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(overlayEl, { autoAlpha: 0, pointerEvents: 'none' });
          isAnimatingRef.current = false;
          if (restoreFocus) menuButtonRef.current?.focus();
        },
      });

      tl.to(siblingEl, { xPercent: 108, duration: dur * 0.85, ease }, 0);
      tl.to(activeEl, { scale: 1, xPercent: 0, x: 0, '--cut': '100%', duration: dur, ease }, 0);
    },
    [config.transitionDuration, getCards]
  );

  const toggleMenu = useCallback(() => {
    if (isAnimatingRef.current) return;
    if (!isMenuOpen) {
      setIsMenuOpen(true);
      requestAnimationFrame(() => animateMenuOpen());
    } else {
      setIsMenuOpen(false);
      animateMenuClose(false);
    }
  }, [animateMenuClose, animateMenuOpen, isMenuOpen]);

  const handleCardHover = useCallback(
    (route: SpatialRouteId, isHovering: boolean) => {
      if (!isMenuOpen || isAnimatingRef.current || isMobileViewport) return;
      if (route === activeRoute) return;
      const { activeEl, siblingEl } = getCards();
      const baseCut = config.cardCutPercent;

      if (!isHovering) {
        if (activeEl) {
          gsap.to(activeEl, { xPercent: getRestXPercent('active'), '--cut': `${baseCut}%`, duration: 0.5, ease: 'power3.out' });
        }
        if (siblingEl) {
          gsap.to(siblingEl, { xPercent: getRestXPercent('sibling'), '--cut': `${baseCut}%`, duration: 0.5, ease: 'power3.out' });
        }
        return;
      }

      if (activeEl) {
        gsap.to(activeEl, { xPercent: getRestXPercent('active') - 2.2, duration: 0.55, ease: 'power3.out' });
      }
      if (siblingEl) {
        gsap.to(siblingEl, { xPercent: getRestXPercent('sibling') - 2.5, '--cut': `${baseCut + 7.5}%`, duration: 0.55, ease: 'power3.out' });
      }
    },
    [activeRoute, config.cardCutPercent, getCards, getRestXPercent, isMenuOpen, isMobileViewport]
  );

  const selectRoute = useCallback(
    (targetRoute: SpatialRouteId) => {
      if (isAnimatingRef.current) return;
      if (targetRoute === activeRoute) {
        setIsMenuOpen(false);
        return animateMenuClose(false);
      }

      const overlayEl = overlayRootRef.current;
      const { activeEl, siblingEl } = getCards();
      if (!siblingEl || !activeEl || !overlayEl) {
        setActiveRoute(targetRoute);
        setIsMenuOpen(false);
        return;
      }

      const ease = ensureSpatialEase();
      isAnimatingRef.current = true;
      const dur = Math.max(config.transitionDuration, 0.78);

      gsap.killTweensOf([overlayEl, activeEl, siblingEl]);
      gsap.set(siblingEl, { zIndex: 25 });

      const tl = gsap.timeline();
      tl.to(activeEl, { xPercent: -45, autoAlpha: 0, duration: dur * 0.7, ease }, 0);
      tl.to(siblingEl, { xPercent: 0, x: 0, scale: 1, '--cut': '100%', duration: dur, ease }, 0);
      tl.call(() => {
        // Because casesCardRef and aboutCardRef never swap route props,
        // siblingEl stays 100% identical while React commits the route underneath.
        setActiveRoute(targetRoute);
        setIsMenuOpen(false);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            gsap.set(overlayEl, { autoAlpha: 0, pointerEvents: 'none' });
            gsap.set([activeEl, siblingEl], { scale: 1, xPercent: 0, x: 0, autoAlpha: 1, '--cut': '100%' });
            isAnimatingRef.current = false;
          });
        });
      });
    },
    [activeRoute, animateMenuClose, config.transitionDuration, getCards, setActiveRoute]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMenuOpen) {
        setIsMenuOpen(false);
        animateMenuClose(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [animateMenuClose, isMenuOpen]);

  const handleLogoClick = () => {
    if (!isMenuOpen) {
      setActiveRoute('cases');
      return window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    selectRoute('cases');
  };

  return (
    <div className={`w-full select-none font-sans ${className}`}>
      <HeaderBar
        config={config}
        headerColor={config.inkColor}
        isMenuOpen={isMenuOpen}
        menuButtonRef={menuButtonRef}
        onLogoClick={handleLogoClick}
        onToggleMenu={toggleMenu}
      />

      {activeRoute === 'about' && (
        <div
          className="fixed inset-0 z-[505] overflow-y-auto"
          style={{ backgroundColor: config.bgColor, color: config.inkColor }}
        >
          <PageMirrorView
            route="about"
            inkColor={config.inkColor}
            mutedColor={config.mutedColor}
            onBackClick={() => setActiveRoute('cases')}
          />
        </div>
      )}

      <div
        ref={overlayRootRef}
        role="dialog"
        aria-label="Menu"
        aria-modal="true"
        className="fixed inset-0 z-[510] pointer-events-none opacity-0 overflow-hidden"
        style={{ backgroundColor: config.overlayBgColor }}
      >
        <TileCard
          route="cases"
          cardRef={(el) => { casesCardRef.current = el; }}
          zIndex={activeRoute === 'cases' ? 2 : 3}
          initialCut={activeRoute === 'cases' ? '100%' : `${config.cardCutPercent}%`}
          bgColor={config.bgColor}
          inkColor={config.inkColor}
          mutedColor={config.mutedColor}
          tabIndex={isMenuOpen ? 0 : -1}
          onMouseEnter={() => handleCardHover('cases', true)}
          onMouseLeave={() => handleCardHover('cases', false)}
          onClick={() => selectRoute('cases')}
        />

        <TileCard
          route="about"
          cardRef={(el) => { aboutCardRef.current = el; }}
          zIndex={activeRoute === 'about' ? 2 : 3}
          initialCut={activeRoute === 'about' ? '100%' : `${config.cardCutPercent}%`}
          bgColor={config.bgColor}
          inkColor={config.inkColor}
          mutedColor={config.mutedColor}
          tabIndex={isMenuOpen ? 0 : -1}
          onMouseEnter={() => handleCardHover('about', true)}
          onMouseLeave={() => handleCardHover('about', false)}
          onClick={() => selectRoute('about')}
        />
      </div>
    </div>
  );
}
