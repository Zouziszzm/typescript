'use client';

import React, { useState } from 'react';
import CaseStudyReveal from './component';

export default function CaseStudyRevealPreview() {
  const [activeId, setActiveId] = useState<string | null>(null);

  return (
    <div className="w-full">
      <CaseStudyReveal activeId={activeId} onActiveIdChange={setActiveId} />
    </div>
  );
}
