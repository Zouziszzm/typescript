export interface HairlineHeroData {
  /** Small uppercase eyebrow label */
  eyebrow?: string;
  /** Component title shown after preloader completes */
  title: string;
  /** Component description shown below the title */
  description: string;
}

export interface HairlineProgressPreloaderProps {
  /** Status label above the progress line */
  loadingLabel?: string;
  /** List of asset paths cycled during loading */
  assetPaths?: string[];
  /** Short editorial bio shown in row 3 right column */
  introBio?: string;
  /** Total simulated loading duration in ms */
  durationMs?: number;
  /** Incrementing key to replay the preloader sequence */
  replayKey?: number;
  /** Component name & description revealed after preloader completes */
  heroData?: HairlineHeroData;
  /** Optional custom home page content rendered beneath the preloader */
  children?: React.ReactNode;
  /** Callback fired when preloader reaches 100% and begins exit */
  onComplete?: () => void;
  /** Optional wrapper class name */
  className?: string;
}
