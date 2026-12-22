'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import styles from '../styles.module.css';
import type { ContactBlock, FocusMarket, NavLinkItem } from './types';

interface DropdownOverlayProps {
  isOpen: boolean;
  contained: boolean;
  markets: FocusMarket[];
  activeMarketId: string;
  exploreLinks: NavLinkItem[];
  companyLinks: NavLinkItem[];
  socialLinks: NavLinkItem[];
  contactBlocks: ContactBlock[];
  onSelectMarket: (market: FocusMarket) => void;
  onNavigate?: (href: string, label: string) => void;
  onClose: () => void;
}

export function DropdownOverlay({
  isOpen,
  contained,
  markets,
  activeMarketId,
  exploreLinks,
  companyLinks,
  socialLinks,
  contactBlocks,
  onSelectMarket,
  onNavigate,
  onClose,
}: DropdownOverlayProps) {
  const overlayRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const [hoveredGroup, setHoveredGroup] = useState<{
    group: string;
    id: string;
  } | null>(null);

  useEffect(() => {
    const overlay = overlayRef.current;
    const line = lineRef.current;
    if (!overlay || !line) return;

    const mainItems = overlay.querySelectorAll('[data-anim="main-item"]');
    const subItems = overlay.querySelectorAll('[data-anim="sub-item"]');
    const headings = overlay.querySelectorAll('[data-anim="heading"]');
    const footerItems = overlay.querySelectorAll('[data-anim="footer"]');

    gsap.set(overlay, { top: '100%', display: 'none' });
    gsap.set(line, { opacity: 0 });
    gsap.set(mainItems, { y: 12, filter: 'blur(5px)', opacity: 0 });
    gsap.set(subItems, { y: 10, opacity: 0 });
    gsap.set([headings, footerItems], { opacity: 0 });

    const tl = gsap.timeline({ paused: true });
    tl.fromTo(
      overlay,
      { top: contained ? '100%' : '100vh', display: 'none' },
      {
        top: contained ? '0%' : '0vh',
        display: 'grid',
        duration: 1.5,
        ease: 'power4.inOut',
      }
    )
      .to(line, { opacity: 0.3, duration: 0.8, ease: 'power2.out' }, '-=0.8')
      .to(headings, { opacity: 1, duration: 0.2, stagger: 0.2 }, '-=0.5')
      .to(
        mainItems,
        {
          y: 0,
          filter: 'blur(0px)',
          opacity: 1,
          duration: 0.5,
          stagger: 0.1,
          clearProps: 'filter',
        },
        '<'
      )
      .to(subItems, { y: 0, opacity: 1, duration: 0.5, stagger: 0.05 }, '-=1')
      .to(footerItems, { opacity: 1, duration: 0.5, stagger: 0.1 }, '-=0.8');

    tlRef.current = tl;
    return () => {
      tl.kill();
    };
  }, [contained]);

  useEffect(() => {
    const tl = tlRef.current;
    if (!tl) return;
    if (isOpen) {
      tl.timeScale(1).play();
    } else {
      tl.timeScale(1.5).reverse();
    }
  }, [isOpen]);

  const isBlurred = (group: string, id: string) =>
    hoveredGroup !== null &&
    hoveredGroup.group === group &&
    hoveredGroup.id !== id;

  return (
    <nav
      ref={overlayRef}
      aria-hidden={!isOpen}
      className={`${styles.dropDown} ${contained ? styles.dropDownContained : ''}`}
    >
      <div ref={lineRef} className={styles.dropDownLine} />

      <div className={styles.dropDownInner}>
        <div className={styles.dropDownGrid}>
          <ul className={styles.mainMenuList}>
            <li data-anim="heading" className={styles.sectionHeading}>
              Our Focus
            </li>
            {markets.map((market) => (
              <li
                key={market.id}
                data-anim="main-item"
                data-current={market.id === activeMarketId ? 'true' : 'false'}
                data-blurred={isBlurred('main', market.id) ? 'true' : 'false'}
                className={styles.mainMenuWrapper}
                onMouseEnter={() =>
                  setHoveredGroup({ group: 'main', id: market.id })
                }
                onMouseLeave={() => setHoveredGroup(null)}
              >
                <a
                  href={market.href}
                  className={styles.mainMenuItem}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectMarket(market);
                    onClose();
                  }}
                >
                  {market.label}
                </a>
              </li>
            ))}
          </ul>

          <div className={styles.subMenuGroup}>
            <ul className={styles.subMenuList}>
              <li data-anim="heading" className={styles.sectionHeading}>
                Explore our
              </li>
              {exploreLinks.map((item) => (
                <li
                  key={item.id}
                  data-anim="sub-item"
                  data-blurred={isBlurred('explore', item.id) ? 'true' : 'false'}
                  className={styles.subMenuWrapper}
                  onMouseEnter={() =>
                    setHoveredGroup({ group: 'explore', id: item.id })
                  }
                  onMouseLeave={() => setHoveredGroup(null)}
                >
                  <a
                    href={item.href}
                    className={styles.subMenuItem}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate?.(item.href, item.label);
                      onClose();
                    }}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>

            <ul className={styles.subMenuList}>
              <li data-anim="heading" className={styles.sectionHeading}>
                Company
              </li>
              {companyLinks.map((item) => (
                <li
                  key={item.id}
                  data-anim="sub-item"
                  data-blurred={isBlurred('company', item.id) ? 'true' : 'false'}
                  className={styles.subMenuWrapper}
                  onMouseEnter={() =>
                    setHoveredGroup({ group: 'company', id: item.id })
                  }
                  onMouseLeave={() => setHoveredGroup(null)}
                >
                  <a
                    href={item.href}
                    className={styles.subMenuItem}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate?.(item.href, item.label);
                      onClose();
                    }}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={styles.dropDownFooter}>
          <div data-anim="footer" className={styles.socialGroup}>
            {socialLinks.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className={styles.buttonLine}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate?.(item.href, item.label);
                }}
              >
                <span>{item.label}</span>
                <span className={styles.buttonLineTrack}>
                  <span className={styles.buttonLineOne} />
                  <span className={styles.buttonLineTwo} />
                </span>
              </a>
            ))}
          </div>

          <div data-anim="footer" className={styles.contactGrid}>
            {contactBlocks.map((block) => (
              <div key={block.heading}>
                <div className="font-medium text-white">{block.heading}</div>
                <div>{block.detail}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
