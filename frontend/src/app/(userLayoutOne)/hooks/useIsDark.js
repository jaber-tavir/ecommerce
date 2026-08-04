// hooks/useIsDark.js
import { useTheme } from "next-themes";

export function useIsDark() {
  const { theme, systemTheme } = useTheme();
  return theme === "system"
    ? systemTheme === "dark"
    : theme === "dark";
}
