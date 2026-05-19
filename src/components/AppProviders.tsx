"use client";

import { ReaderThemeProvider } from "./ReaderThemeProvider";
import { SettingsDrawerProvider } from "./SettingsDrawer";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ReaderThemeProvider>
      <SettingsDrawerProvider>{children}</SettingsDrawerProvider>
    </ReaderThemeProvider>
  );
}
