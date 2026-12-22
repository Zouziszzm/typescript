'use client';

import React from 'react';
import {
  DEFAULT_FOOTER_CONFIG,
  DEFAULT_INDEX_LINKS,
  DEFAULT_INFO_ITEMS,
  DEFAULT_LEGAL_LINKS,
  DEFAULT_SOCIAL_LINKS,
} from './parts/data';
import styles from './parts/styles.module.css';
import type { EditorialFooterConfig, EditorialMarqueeFooterProps } from './parts/types';

function RollingText({ children }: { children: React.ReactNode }) {
  return (
    <span className={styles.hoverText}>
      <span className={styles.hoverTextInner}>
        <span className={styles.hoverTextCurrent}>{children}</span>
        <span aria-hidden="true" className={styles.hoverTextNext}>
          {children}
        </span>
      </span>
    </span>
  );
}

function AtelierMonogram() {
  return (
    <svg
      width="2557"
      height="1192"
      viewBox="0 0 2557 1192"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-14 w-auto sm:h-20"
      aria-label="Statics Mark"
    >
      <path
        d="M15.1446 1191.16C5.04821 1191.16 0 1183.71 0 1168.82V1000.82C0 993.081 0.201928 986.826 0.605788 982.059C1.4135 977.293 3.83664 973.422 7.87521 970.442L166.591 863.211V704.152L10.2983 561.177C3.43278 555.22 0 546.284 0 534.369V206.42C0 196.889 0.403856 190.037 1.21157 185.867C2.01928 181.101 5.04821 176.038 10.2983 170.676L169.62 11.6167C173.658 8.04232 177.293 5.36154 180.524 3.57434C184.159 1.19145 188.602 0 193.851 0H357.413C367.51 0 372.558 7.44661 372.558 22.3399V174.251C372.558 187.356 369.529 196.292 363.471 201.059L204.755 297.567V462.881L363.471 596.92C369.529 601.09 372.558 610.623 372.558 625.515V1014.23C372.558 1018.99 371.952 1024.06 370.741 1029.42C369.933 1034.78 367.914 1038.65 364.683 1041.04L174.466 1180.44C172.043 1182.22 169.014 1184.61 165.379 1187.59C162.148 1189.97 158.918 1191.16 155.687 1191.16H15.1446ZM636.028 1191.16C625.931 1191.16 620.883 1183.71 620.883 1168.82V237.696H514.871C504.774 237.696 499.726 230.249 499.726 215.356V22.3399C499.726 7.44661 504.774 0 514.871 0H928.622C938.718 0 943.767 7.44661 943.767 22.3399V215.356C943.767 230.249 938.718 237.696 928.622 237.696H822.61V1168.82C822.61 1183.71 817.561 1191.16 807.465 1191.16H636.028ZM1099.85 1191.16C1089.75 1191.16 1084.7 1183.71 1084.7 1168.82V340.459C1084.7 332.715 1086.73 323.779 1090.76 313.651L1234.33 13.4039C1238.78 4.46796 1245.24 0 1253.72 0H1454.23C1463.12 0 1469.59 4.46796 1473.62 13.4039L1617.79 313.651C1621.84 321.992 1623.85 330.928 1623.85 340.459V1168.82C1623.85 1183.71 1618.81 1191.16 1608.71 1191.16H1437.27C1427.18 1191.16 1422.12 1183.71 1422.12 1168.82V789.043H1287.03V1168.82C1287.03 1183.71 1281.99 1191.16 1271.89 1191.16H1099.85ZM1354.28 596.92C1391.44 596.92 1416.48 585.005 1429.4 561.177C1442.73 536.751 1449.39 490.583 1449.39 422.67C1449.39 354.757 1442.73 308.885 1429.4 285.056C1416.48 260.631 1391.44 248.419 1354.28 248.419C1317.53 248.419 1292.49 260.631 1279.17 285.056C1266.24 308.885 1259.78 354.757 1259.78 422.67C1259.78 490.583 1266.24 536.751 1279.17 561.177C1292.49 585.005 1317.53 596.92 1354.28 596.92ZM1902.02 1191.16C1891.93 1191.16 1886.88 1183.71 1886.88 1168.82V237.696H1780.87C1770.77 237.696 1765.73 230.249 1765.73 215.356V22.3399C1765.73 7.44661 1770.77 0 1780.87 0H2194.62C2204.71 0 2209.77 7.44661 2209.77 22.3399V215.356C2209.77 230.249 2204.71 237.696 2194.62 237.696H2088.61V1168.82C2088.61 1183.71 2083.55 1191.16 2073.46 1191.16H1902.02ZM2370.09 1191.16C2359.99 1191.16 2354.94 1183.71 2354.94 1168.82V22.3399C2354.94 7.44661 2359.99 0 2370.09 0H2541.53C2551.62 0 2556.67 7.44661 2556.67 22.3399V1168.82C2556.67 1183.71 2551.62 1191.16 2541.53 1191.16H2370.09Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function EditorialMarqueeFooter({
  infoItems = DEFAULT_INFO_ITEMS,
  indexLinks = DEFAULT_INDEX_LINKS,
  socialLinks = DEFAULT_SOCIAL_LINKS,
  legalLinks = DEFAULT_LEGAL_LINKS,
  copyright = "© 2026 DON'T YOU DARE GO HOLLOW. ALL RIGHTS RESERVED.",
  creditLabel = 'HESITATION IS DEFEAT',
  creditHref = '#ashina',
  config: configOverrides,
  onScrollTop,
  className = '',
}: EditorialMarqueeFooterProps) {
  const config: EditorialFooterConfig = {
    ...DEFAULT_FOOTER_CONFIG,
    ...configOverrides,
    theme: {
      ...DEFAULT_FOOTER_CONFIG.theme,
      ...configOverrides?.theme,
    },
  };

  const {
    theme,
    marqueeText,
    marqueeDuration,
    marqueeScale,
    marqueeDirection,
    marqueePaused,
    pauseOnHover,
    hoverSpeed,
    showTopArrow,
    showCreditLine,
  } = config;

  const handleScrollTop = () => {
    if (onScrollTop) {
      onScrollTop();
      return;
    }
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const marqueeItems = [marqueeText, marqueeText, marqueeText, marqueeText];

  return (
    <footer
      className={`relative w-full overflow-hidden flex flex-col transition-colors duration-300 ${className}`}
      style={
        {
          backgroundColor: theme.surface,
          color: theme.ink,
          '--hover-speed': `${hoverSpeed}s`,
        } as React.CSSProperties
      }
    >
      <div className="relative flex flex-1 flex-col justify-between px-5 pt-7 pb-5 sm:px-8 sm:pt-8 sm:pb-6">
        {/* Top 4-Column Grid */}
        <div className="relative grid grid-cols-1 gap-8 sm:grid-cols-4 sm:gap-6">
          {/* Col 1: Brand Monogram */}
          <div className="flex items-start justify-between sm:col-span-2">
            <AtelierMonogram />
            {showTopArrow && (
              <button
                type="button"
                onClick={handleScrollTop}
                aria-label="Scroll to top"
                className={`${styles.topArrowBtn} sm:hidden inline-flex h-8 w-8 items-center justify-center border cursor-pointer`}
                style={{ borderColor: theme.border }}
              >
                <svg
                  viewBox="0 0 12 12"
                  fill="none"
                  className={`${styles.topArrowSvg} h-3.5 w-3.5`}
                >
                  <path
                    d="M2 6H10M10 6L6.5 2.5M10 6L6.5 9.5"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            )}
          </div>

          {/* Col 3: Studio Info */}
          <div className="flex flex-col gap-5 sm:col-span-1">
            {infoItems.map((item) => (
              <div key={item.label}>
                <div
                  className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.08em]"
                  style={{ color: theme.muted }}
                >
                  {item.label}
                </div>
                {item.href ? (
                  <a
                    href={item.href}
                    className={`${styles.menuLink} text-sm leading-snug`}
                  >
                    <RollingText>{item.value}</RollingText>
                  </a>
                ) : (
                  <p className="whitespace-pre-line text-sm leading-snug">{item.value}</p>
                )}
              </div>
            ))}
          </div>

          {/* Col 4: Index & Socials + Desktop Back-to-Top Arrow */}
          <div className="relative flex flex-col justify-between sm:col-span-1">
            {showTopArrow && (
              <button
                type="button"
                onClick={handleScrollTop}
                aria-label="Scroll to top"
                className={`${styles.topArrowBtn} hidden sm:inline-flex absolute right-0 top-0 h-7 w-7 items-center justify-center cursor-pointer`}
              >
                <svg
                  viewBox="0 0 12 12"
                  fill="none"
                  className={`${styles.topArrowSvg} h-3.5 w-3.5`}
                >
                  <path
                    d="M2 6H10M10 6L6.5 2.5M10 6L6.5 9.5"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            )}

            <div>
              <div
                className="mb-2 font-mono text-[10px] uppercase tracking-[0.08em]"
                style={{ color: theme.muted }}
              >
                INDEX
              </div>
              <ul className="flex flex-col items-start gap-1">
                {indexLinks.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={(e) => e.preventDefault()}
                      className={`${styles.menuLink} text-sm`}
                    >
                      <RollingText>{link.label}</RollingText>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6">
              <div
                className="mb-2 font-mono text-[10px] uppercase tracking-[0.08em]"
                style={{ color: theme.muted }}
              >
                SOCIAL
              </div>
              <ul className="flex flex-col items-start gap-1">
                {socialLinks.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={(e) => e.preventDefault()}
                      className={`${styles.menuLink} text-sm`}
                    >
                      <RollingText>{link.label}</RollingText>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Oversized Infinite Horizontal Marquee — anchored right above bottom bar */}
        <div
          className={`mt-auto mb-3 sm:mb-4 -mx-5 sm:-mx-8 overflow-hidden select-none ${
            pauseOnHover ? styles.marqueePauseOnHover : ''
          }`}
          style={
            {
              '--marquee-duration': `${marqueeDuration}s`,
              '--marquee-direction': marqueeDirection === 'ltr' ? 'reverse' : 'normal',
            } as React.CSSProperties
          }
        >
          <div
            className={`${styles.marqueeTrack} ${
              marqueePaused ? styles.marqueePaused : ''
            }`}
          >
            {[0, 1].map((dup) => (
              <div key={dup} className="flex shrink-0 items-end" aria-hidden={dup === 1}>
                {marqueeItems.map((word, idx) => (
                  <span
                    key={`${dup}-${idx}`}
                    className="shrink-0 pr-[0.14em] font-bold tracking-[-0.04em] uppercase whitespace-nowrap leading-[0.78]"
                    style={{
                      fontSize: `clamp(${(4.5 * marqueeScale).toFixed(2)}rem, ${(18 * marqueeScale).toFixed(2)}vw, ${(21 * marqueeScale).toFixed(2)}rem)`,
                    }}
                  >
                    {word}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Meta & Legal Bar */}
        <div className="grid grid-cols-1 items-end gap-3 pt-2 font-mono text-[11px] uppercase tracking-[0.04em] sm:grid-cols-4">
          <div className="sm:col-span-2" style={{ color: theme.muted }}>
            {copyright}
          </div>

          <div className="sm:col-span-1">
            <a
              href={creditHref}
              onClick={(e) => e.preventDefault()}
              className={showCreditLine ? styles.creditLink : 'inline-block'}
            >
              {creditLabel}
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:col-span-1 sm:justify-end">
            {legalLinks.map((link, idx) => (
              <React.Fragment key={link.label}>
                <a
                  href={link.href}
                  onClick={(e) => e.preventDefault()}
                  className={styles.menuLink}
                >
                  <RollingText>{link.label}</RollingText>
                </a>
                {idx < legalLinks.length - 1 && (
                  <span style={{ color: theme.muted }}>/</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
