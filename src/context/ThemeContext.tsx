import React, { createContext, useContext, useMemo, useState } from "react";
import { useColorScheme } from "react-native";
import { AppTheme, darkTheme, lightTheme } from "@/constants/theme";

interface ThemeContextValue {
  theme: AppTheme;
  isDark: boolean;
  toggle: () => void;
  useSystem: boolean;
  setUseSystem: (value: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [useSystem, setUseSystem] = useState(true);
  const [manualDark, setManualDark] = useState(systemScheme === "dark");

  const isDark = useSystem ? systemScheme === "dark" : manualDark;
  const theme = isDark ? darkTheme : lightTheme;

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      isDark,
      toggle: () => {
        setUseSystem(false);
        setManualDark((prev) => !prev);
      },
      useSystem,
      setUseSystem,
    }),
    [theme, isDark, useSystem]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useAppTheme doit être utilisé dans ThemeProvider");
  return ctx;
}
