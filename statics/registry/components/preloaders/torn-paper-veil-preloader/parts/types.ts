export type VeilCadencePresetId = 'climb' | 'eager' | 'stall' | 'brisk';

export interface VeilCadencePreset {
  id: VeilCadencePresetId;
  label: string;
  description: string;
  cells: number[];
  rests: number[];
}

export type VeilThemeId = 'editorial-light' | 'warm-stone' | 'charcoal-press';

export interface VeilTheme {
  id: VeilThemeId;
  label: string;
  isDark: boolean;
  /** Underlying app page background (e.g. #fbf9f5) */
  pageBg: string;
  /** Preloader veil sheet stock color (e.g. #e6e0d4) */
  paper: string;
  /** Primary ink RGB hex (e.g. #141414) */
  ink: string;
  /** Muted secondary ink */
  muted: string;
  /** Hairline border color */
  border: string;
  /** Accent dot color */
  accent: string;
}

export interface TornPaperVeilConfig {
  /** Stepped odometer cadence preset ('climb' | 'eager' | 'stall' | 'brisk') */
  cadencePreset: VeilCadencePresetId;
  /** Duration of the torn-paper curtain reveal wipe in seconds (default 1.3s) */
  wipeDuration: number;
  /** Hold duration at the penultimate rest stop (e.g. 78) in seconds (default 0.22s) */
  holdDuration: number;
  /** Final sprint duration from penultimate stop to 100 in seconds (default 0.62s) */
  sprintDuration: number;
  /** Tear pulp strip thickness multiplier (default 1.0) */
  tearStripScale: number;
  /** Macro + micro FBM tear edge jaggedness multiplier (default 1.0) */
  tearJaggedness: number;
  /** Cast shadow strength dropped by the torn sheet onto the page below (0 to 0.35, default 0.12) */
  shadowStrength: number;
  /** Deckle rim shadow strength where solid sheet meets torn pulp (0 to 0.3, default 0.08) */
  deckleStrength: number;
  /** Whether the torn paper fuses into the underlying ground paper during boot reveal */
  paperFusion: boolean;
  /** Pin the curtain mid-flight (inset 18% top / 22% bottom) to inspect the live WebGL tear */
  holdMidFlight: boolean;
  /** Color & paper stock theme */
  theme: VeilTheme;
}

export interface TornPaperVeilPreloaderProps {
  title?: string;
  description?: string;
  eyebrow?: string;
  config?: Partial<TornPaperVeilConfig>;
  replayKey?: number;
  className?: string;
}
