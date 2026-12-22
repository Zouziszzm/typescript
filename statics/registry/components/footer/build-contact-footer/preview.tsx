'use client';

import React, { useState } from 'react';
import BuildContactFooter from './component';

export default function BuildContactFooterPreview() {
  const [clickedNotice, setClickedNotice] = useState(false);

  return (
    <div className="min-h-screen w-full bg-[#f4f4f2] text-[#434343]">
      {/* Main Kinetic Contact Section — starts flush at the top, full-page */}
      <BuildContactFooter
        eyebrowLeft="Contact"
        eyebrowRight="2026"
        ctaLabel="CONTACT US"
        ctaHref="#contact-action"
        onCtaClick={(e) => {
          e.preventDefault();
          setClickedNotice(true);
          window.setTimeout(() => setClickedNotice(false), 3000);
        }}
      />

      {/* Minimal Editorial Lower Band providing natural scroll runway */}
      <footer className="mx-auto w-full px-5 pb-24 pt-12 sm:px-8 md:px-10">
        <div className="flex items-baseline justify-between pb-3 text-[13px] sm:text-sm font-normal tracking-tight">
          <span>Studio</span>
          <span className="tracking-[-0.06em]">2026</span>
        </div>
        <div className="h-px w-full bg-[#434343]/20" />

        <div className="mt-10 grid grid-cols-1 gap-8 text-sm sm:grid-cols-3">
          <div className="space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#434343]/55">
              Inquiries
            </p>
            <p className="leading-relaxed">hello@pensatori-studio.com</p>
          </div>
          <div className="space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#434343]/55">
              Location
            </p>
            <p className="leading-relaxed">Milan / Dubai</p>
          </div>
          <div className="space-y-2 sm:text-right">
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#434343]/55">
              Status
            </p>
            <p className="leading-relaxed">
              {clickedNotice
                ? 'Contact action triggered — ready to build.'
                : 'Available for select 2026 commissions'}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
