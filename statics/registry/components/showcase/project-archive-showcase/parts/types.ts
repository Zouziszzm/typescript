export interface EditorialCanvasSpec {
  bg: string;
  accentA: string;
  accentB: string;
  ink: string;
  variant: number;
  aspectRatio: number;
}

export interface ProjectMediaItem {
  id: string;
  src: string;
  alt: string;
  /** Width / height ratio (e.g. 0.67 for 2:3 portrait, 1.33 for 4:3 landscape) */
  aspectRatio: number;
  caption?: string;
  canvasSpec?: EditorialCanvasSpec;
}

export interface ProjectMetaRow {
  label: string;
  value: string;
}

export interface ArchiveProject {
  slug: string;
  title: string;
  description: string;
  liveUrl?: string;
  meta: ProjectMetaRow[];
  media: ProjectMediaItem[];
}

export interface ProjectArchiveShowcaseProps {
  projects?: ArchiveProject[];
  className?: string;
}
