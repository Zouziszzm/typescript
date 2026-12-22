export interface AugeWorkItem {
  id: string;
  titleLines: string[];
  category: string;
  imageUrl: string;
  imageAlt?: string;
}

export interface AugeWorksCarouselProps {
  /** Works projects to render in the infinite vertical index. */
  items?: AugeWorkItem[];
  /** Label shown on hover / accessibility for opening the centered project. */
  viewProjectLabel?: string;
  /** When true (default), automatically advances 1 project every 5s when idle. */
  autoAdvance?: boolean;
  /** When true (default), applies the WebGL2 pointer lens distortion on hover. */
  hoverDistortion?: boolean;
  /** When true (default), alternates between light and dark full-screen curtain backgrounds per cycle. */
  curtainWipe?: boolean;
  /** Optional callback invoked when the centered project media is clicked. */
  onProjectClick?: (item: AugeWorkItem, index: number) => void;
  /** Optional additional class names for the outer stage container. */
  className?: string;
}
