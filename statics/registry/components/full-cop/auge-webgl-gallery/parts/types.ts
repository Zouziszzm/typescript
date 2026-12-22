export interface AugeGalleryItem {
  id: string;
  titleLines: string[];
  category: string;
  imageUrl: string;
  imageAlt?: string;
}

export interface AugeWebglGalleryProps {
  /** Gallery projects to render in the infinite horizontal strip. */
  items?: AugeGalleryItem[];
  /** Monumental display wordmark in the bottom-left of the home page. */
  wordmark?: string;
  /** Eyebrow heading above the editorial bio in the bottom-right column. */
  studioHeading?: string;
  /** Editorial bio paragraph in the bottom-right column. */
  studioBio?: string;
  /** Footer copyright / metadata line at the bottom-left. */
  footerMeta?: string;
  /** When true, enables 1:1 auge-xp.com continuous 200px/s auto-drift, entry sweep, and hover-to-pause. */
  autoDrift?: boolean;
  /** When true (default), applies the WebGL2 pointer lens distortion on hover; set false to keep only scroll distortion. */
  hoverDistortion?: boolean;
  /** Shows the floating Back button (high z-index) to scroll back to the top of the page. */
  showBackButton?: boolean;
  /** Label for the floating Back button. */
  backButtonLabel?: string;
  /** Optional custom handler for the Back button (defaults to smooth scroll to top). */
  onBackClick?: () => void;
  /** Optional additional class names for the outer stage container. */
  className?: string;
}
