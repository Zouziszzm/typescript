'use client';

import React, { useRef, useState } from 'react';
import HairlineProgressPreloader, {
  type HairlinePreloaderHandle,
} from './component';

export default function HairlineProgressPreloaderPreview() {
  const [replayKey, setReplayKey] = useState(0);
  const [completed, setCompleted] = useState(false);
  const preloaderRef = useRef<HairlinePreloaderHandle | null>(null);

  return (
    <div className="relative w-full">
      <HairlineProgressPreloader
        ref={preloaderRef}
        replayKey={replayKey}
        onComplete={() => setCompleted(true)}
      />

      {/* Floating Replay Control */}
      <div className="fixed bottom-14 right-4 z-40 sm:right-6 lg:right-8">
        <button
          type="button"
          onClick={() => {
            setCompleted(false);
            setReplayKey((k) => k + 1);
          }}
          className="inline-flex items-center gap-2 rounded-full border border-[#141414]/15 bg-[#141414]/5 px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-[#141414] backdrop-blur-md hover:bg-[#141414] hover:text-[#fbf9f5] cursor-pointer"
        >
          <span>{completed ? 'Replay Preloader' : 'Loading...'}</span>
        </button>
      </div>
    </div>
  );
}
