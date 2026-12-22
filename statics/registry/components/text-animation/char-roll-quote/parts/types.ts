export type SegmentVariant = 'display' | 'playfair';

export interface QuoteSegment {
  text: string;
  variant: SegmentVariant;
  /** Indices (0-based within `text`) of characters that should roll vertically. */
  rollIndices?: number[];
}

export interface CharRollQuoteProps {
  /** Plain quote string — automatically formats accent words in Playfair Display and selects rolling characters. */
  text?: string;
  /** Optional explicit lines of segments. Overrides `text` when provided. */
  lines?: QuoteSegment[][];
  /** Average interval (ms) between random character rolls. Defaults to 850. */
  intervalMs?: number;
  /** Duration (seconds) of a single character roll tween. Defaults to 0.75. */
  rollDuration?: number;
  /** Primary ink color. Defaults to "#141414". */
  color?: string;
  /** Additional classes for the root container. */
  className?: string;
}
