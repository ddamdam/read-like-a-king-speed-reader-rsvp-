"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  applyReaderThemeToDocument,
  DEFAULT_THEME,
  loadReaderTheme,
  saveReaderTheme,
  type ReaderTheme,
} from "@/lib/reader-theme";

type ReaderThemeContextValue = {
  theme: ReaderTheme;
  setAccentColor: (hex: string) => void;
  setLineOpacity: (opacity: number) => void;
  patchTheme: (partial: Partial<ReaderTheme>) => void;
};

const ReaderThemeContext = createContext<ReaderThemeContextValue | null>(null);

export function ReaderThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState<ReaderTheme>(DEFAULT_THEME);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const loaded = loadReaderTheme();
    setTheme(loaded);
    applyReaderThemeToDocument(loaded);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    applyReaderThemeToDocument(theme);
    saveReaderTheme(theme);
  }, [theme, ready]);

  const patchTheme = useCallback((partial: Partial<ReaderTheme>) => {
    setTheme((t) => ({ ...t, ...partial }));
  }, []);

  const setAccentColor = useCallback((hex: string) => {
    patchTheme({ accentColor: hex });
  }, [patchTheme]);

  const setLineOpacity = useCallback((opacity: number) => {
    patchTheme({ lineOpacity: Math.min(1, Math.max(0, opacity)) });
  }, [patchTheme]);

  const value = useMemo(
    () => ({ theme, setAccentColor, setLineOpacity, patchTheme }),
    [theme, setAccentColor, setLineOpacity, patchTheme],
  );

  return (
    <ReaderThemeContext.Provider value={value}>
      {children}
    </ReaderThemeContext.Provider>
  );
}

export function useReaderTheme(): ReaderThemeContextValue {
  const ctx = useContext(ReaderThemeContext);
  if (!ctx) {
    throw new Error("useReaderTheme must be used within ReaderThemeProvider");
  }
  return ctx;
}
