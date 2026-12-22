export interface BuildContactFooterProps {
  /** Left header label above the hairline divider. Defaults to "Contact". */
  eyebrowLeft?: string;
  /** Right header label / year above the hairline divider. Defaults to "2026". */
  eyebrowRight?: string;
  /** Label revealed inside the morphed "I" button. Defaults to "CONTACT US". */
  ctaLabel?: string;
  /** Destination URL for the contact CTA link. Defaults to "#contact". */
  ctaHref?: string;
  /** Optional click handler for the contact CTA. */
  onCtaClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
  /** Background color of the section (also used for layer separation gaps). */
  backgroundColor?: string;
  /** Primary ink / graphic color. Defaults to "#434343". */
  foregroundColor?: string;
  /** Additional classes for the root section. */
  className?: string;
}
