export interface GoogleFontItem {
  id: string;
  family: string;
  category: "sans-serif" | "serif" | "display" | "monospace" | "handwriting" | string;
  weights: number[];
}

export type GoogleFontCategoryFilter =
  | "all"
  | "sans-serif"
  | "serif"
  | "display"
  | "monospace";

let cachedCatalog: GoogleFontItem[] | null = null;

export async function fetchGoogleFontsCatalog(): Promise<GoogleFontItem[]> {
  if (cachedCatalog) return cachedCatalog;
  const res = await fetch("https://api.fontsource.org/v1/fonts?type=google");
  if (!res.ok) {
    throw new Error(`Failed to fetch Google Fonts catalog (${res.status})`);
  }
  const data = (await res.json()) as GoogleFontItem[];
  cachedCatalog = data;
  return data;
}

export function buildFontFamilyCss(familyName: string, fallback = "sans-serif"): string {
  const clean = familyName.trim().replace(/['"]/g, "");
  return `'${clean}', ${fallback}`;
}

export function buildGoogleFontsCssImport(families: string[]): string {
  const unique = Array.from(
    new Set(
      families
        .map((f) => f.trim().replace(/['"]/g, ""))
        .filter(Boolean)
    )
  );
  if (unique.length === 0) return "";

  const query = unique
    .map((fam) => `family=${encodeURIComponent(fam)}:wght@400;600;700`)
    .join("&");

  return `@import url('https://fonts.googleapis.com/css2?${query}&display=swap');`;
}

