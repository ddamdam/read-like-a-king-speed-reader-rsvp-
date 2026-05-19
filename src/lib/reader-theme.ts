export type ReaderTheme = {
  accentColor: string;
  lineOpacity: number;
};

export const THEME_STORAGE_KEY = "kosiarka-reader-theme";

export const COLOR_PALETTE: { name: string; hex: string }[] = [
  { name: "Żółty", hex: "#fbbf24" },
  { name: "Pomarańcz", hex: "#fb923c" },
  { name: "Czerwony", hex: "#f87171" },
  { name: "Róż", hex: "#f472b6" },
  { name: "Fiolet", hex: "#c084fc" },
  { name: "Indygo", hex: "#818cf8" },
  { name: "Niebieski", hex: "#38bdf8" },
  { name: "Cyjan", hex: "#22d3ee" },
  { name: "Miętowy", hex: "#34d399" },
  { name: "Zielony", hex: "#4ade80" },
  { name: "Limonka", hex: "#a3e635" },
  { name: "Biały", hex: "#f4f4f5" },
];

export const DEFAULT_THEME: ReaderTheme = {
  accentColor: "#fbbf24",
  lineOpacity: 0.35,
};

export function loadReaderTheme(): ReaderTheme {
  if (typeof window === "undefined") return DEFAULT_THEME;
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return DEFAULT_THEME;
    const parsed = JSON.parse(raw) as Partial<ReaderTheme>;
    return {
      accentColor: parsed.accentColor ?? DEFAULT_THEME.accentColor,
      lineOpacity:
        typeof parsed.lineOpacity === "number"
          ? Math.min(1, Math.max(0, parsed.lineOpacity))
          : DEFAULT_THEME.lineOpacity,
    };
  } catch {
    return DEFAULT_THEME;
  }
}

export function saveReaderTheme(theme: ReaderTheme): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(theme));
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace("#", "");
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h.padStart(6, "0").slice(0, 6);
  return {
    r: parseInt(full.slice(0, 2), 16) || 0,
    g: parseInt(full.slice(2, 4), 16) || 0,
    b: parseInt(full.slice(4, 6), 16) || 0,
  };
}

export function hexWithAlpha(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function applyReaderThemeToDocument(theme: ReaderTheme): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.style.setProperty("--reader-accent", theme.accentColor);
  root.style.setProperty("--reader-line-opacity", String(theme.lineOpacity));
  root.style.setProperty(
    "--reader-accent-muted",
    hexWithAlpha(theme.accentColor, 0.15),
  );
  root.style.setProperty(
    "--reader-line-h",
    hexWithAlpha(theme.accentColor, theme.lineOpacity * 0.85),
  );
  root.style.setProperty(
    "--reader-line-v",
    hexWithAlpha(theme.accentColor, Math.min(1, theme.lineOpacity * 1.8)),
  );
}
