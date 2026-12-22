'use client';

import React, { useState } from 'react';
import AugeWebglGallery from './component';

type VariantMode = 'strip' | 'original';

export default function AugeWebglGalleryPreview() {
  const [variant, setVariant] = useState<VariantMode>('original');
  const [hoverDistortion, setHoverDistortion] = useState(true);
  const [downloading, setDownloading] = useState(false);

  const handleDownloadVariant = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      const res = await fetch('/api/download/auge-webgl-gallery');
      if (!res.ok) throw new Error(`Download failed (${res.status})`);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `auge-webgl-gallery-${variant}.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to download variant:', err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="relative h-screen w-screen">
      <AugeWebglGallery
        key={variant}
        autoDrift={variant === 'original'}
        hoverDistortion={hoverDistortion}
        showBackButton={false}
        studioHeading={variant === 'original' ? 'AUGE XP ORIGINAL' : 'AUGE WEBGL GALLERY'}
        studioBio={
          variant === 'original'
            ? '1:1 recreation of auge-xp.com: continuous 200px/s auto-drift, hover-to-pause, scroll direction flip, and WebGL2 bow & lens distortion.'
            : 'Full-screen infinite horizontal WebGL2 project gallery with staircase height interpolation, inner parallax, and velocity-driven bow distortion.'
        }
      />

      {/* Variant Switcher & Per-Variant Download integrated into the bottom metadata row */}
      <div className="pointer-events-auto absolute right-4 bottom-4 z-50 flex items-center gap-3 font-mono text-[10px] tracking-[0.14em] uppercase sm:right-6 lg:right-8">
        <div role="group" aria-label="Animation Variant" className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setVariant('strip')}
            className={`cursor-pointer transition-colors ${
              variant === 'strip'
                ? 'text-[#141414] underline underline-offset-4'
                : 'text-[#73706b] hover:text-[#141414]'
            }`}
          >
            Scroll Strip
          </button>
          <span className="text-[#a39e95]" aria-hidden="true">
            /
          </span>
          <button
            type="button"
            onClick={() => setVariant('original')}
            className={`cursor-pointer transition-colors ${
              variant === 'original'
                ? 'text-[#141414] underline underline-offset-4'
                : 'text-[#73706b] hover:text-[#141414]'
            }`}
          >
            1:1 Original
          </button>
        </div>

        <span className="text-[#a39e95]" aria-hidden="true">
          |
        </span>

        <button
          type="button"
          onClick={() => setHoverDistortion((prev) => !prev)}
          aria-pressed={hoverDistortion}
          className={`cursor-pointer transition-colors ${
            hoverDistortion
              ? 'text-[#141414] underline underline-offset-4'
              : 'text-[#73706b] hover:text-[#141414]'
          }`}
        >
          {hoverDistortion ? 'Hover Lens: On' : 'Hover Lens: Off'}
        </button>

        <span className="text-[#a39e95]" aria-hidden="true">
          |
        </span>

        <button
          type="button"
          onClick={handleDownloadVariant}
          disabled={downloading}
          className="cursor-pointer text-[#141414] transition-colors hover:underline underline-offset-4 disabled:opacity-50"
        >
          {downloading
            ? 'Packaging...'
            : `Download ${variant === 'original' ? 'Original' : 'Strip'}`}
        </button>
      </div>
    </div>
  );
}
