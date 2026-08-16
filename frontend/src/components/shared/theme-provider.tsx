'use client';

import { ThemeProvider as NextThemesProvider } from 'next-themes';

/**
 * Applies the `.dark` class that globals.css already defines a full palette
 * for. Without this the dark token set is unreachable.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
