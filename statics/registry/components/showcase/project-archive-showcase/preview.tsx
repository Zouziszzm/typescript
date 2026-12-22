'use client';

import React from 'react';
import ProjectArchiveShowcase from './component';
import { DEFAULT_ARCHIVE_PROJECTS } from './parts/data';

export default function ProjectArchiveShowcasePreview() {
  return <ProjectArchiveShowcase projects={DEFAULT_ARCHIVE_PROJECTS} />;
}
