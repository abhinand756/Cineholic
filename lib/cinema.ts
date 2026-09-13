import type { Movie } from "@/types";

export interface CinemaGroup {
  id: string;
  label: string;
  flag: string;
  languages: string[];
}

export const CINEMA_GROUPS: CinemaGroup[] = [
  { id: "indian", label: "Indian", flag: "🇮🇳", languages: ["hi", "te", "ta", "ml", "kn"] },
  { id: "korean", label: "Korean", flag: "🇰🇷", languages: ["ko"] },
  { id: "japanese", label: "Japanese", flag: "🇯🇵", languages: ["ja"] },
  { id: "chinese", label: "Chinese", flag: "🇨🇳", languages: ["zh"] },
  { id: "french", label: "French", flag: "🇫🇷", languages: ["fr"] },
  { id: "spanish", label: "Spanish", flag: "🇪🇸", languages: ["es"] },
  { id: "german", label: "German", flag: "🇩🇪", languages: ["de"] },
  { id: "turkish", label: "Turkish", flag: "🇹🇷", languages: ["tr"] },
];

export const LANGUAGE_LABELS: Record<string, string> = {
  hi: "Hindi",
  te: "Telugu",
  ta: "Tamil",
  ml: "Malayalam",
  kn: "Kannada",
  bn: "Bengali",
  pa: "Punjabi",
  mr: "Marathi",
  ko: "Korean",
  ja: "Japanese",
  zh: "Chinese",
  fr: "French",
  es: "Spanish",
  de: "German",
  it: "Italian",
  ru: "Russian",
  tr: "Turkish",
  th: "Thai",
  id: "Indonesian",
  ar: "Arabic",
  pt: "Portuguese",
};

export function mergeMovieLists(lists: Movie[][]): Movie[] {
  const seen = new Set<number>();
  const merged: Movie[] = [];
  for (const list of lists) {
    for (const movie of list) {
      if (seen.has(movie.id)) continue;
      seen.add(movie.id);
      merged.push(movie);
    }
  }
  return merged.sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0));
}

export function labelForLanguages(languages: string[]): string {
  const group = CINEMA_GROUPS.find(
    (g) =>
      g.languages.length === languages.length &&
      g.languages.every((l) => languages.includes(l))
  );
  if (group) return group.label;
  const labels = languages.map(
    (l) => LANGUAGE_LABELS[l] ?? l.toUpperCase()
  );
  return labels.join(", ");
}