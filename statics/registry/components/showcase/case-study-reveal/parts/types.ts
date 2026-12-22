export interface CaseStudyItem {
  id: string;
  slug: string;
  indexLabel: string;
  title: string;
  category: string;
  year: string;
  client: string;
  collaborators?: string;
  tags: string[];
  image: string;
  imageAlt: string;
  description: string;
}

export interface CaseStudyRevealConfig {
  bgColor: string;
  inkColor: string;
  mutedColor: string;
  accentColor: string;
  borderColor: string;
  transitionDuration: number;
  fadeDuration: number;
  useWindowScroll: boolean;
}

export interface CaseStudyRevealProps {
  cases?: CaseStudyItem[];
  defaultActiveId?: string | null;
  activeId?: string | null;
  onActiveIdChange?: (id: string | null) => void;
  brandLabel?: string;
  fullPage?: boolean;
  onExitFullPage?: () => void;
  config?: Partial<CaseStudyRevealConfig>;
  className?: string;
}
