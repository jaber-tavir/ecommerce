"use client";

import { ThemeProvider } from "next-themes";

export default function Providers({ children }) {
  return (
    <ThemeProvider
      // attribute="class"
      // defaultTheme="system"
      // enableSystem
      // disableTransitionOnChange
      attribute="class"
      defaultTheme="light" // Set dark as default
      enableSystem={false}
      storageKey="theme"
    >
      {children}
    </ThemeProvider>
  );
}
