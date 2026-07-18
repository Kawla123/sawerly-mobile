// Aligné sur l'identité du site web (Header.tsx / Button.tsx) : dégradé rose -> orange.
export const palette = {
  brand: "#DB2777",
  brandDark: "#F97316",
  success: "#22C55E",
  warning: "#F59E0B",
  danger: "#EF4444",
};

export const brandGradient = [palette.brand, palette.brandDark] as const;

export type AppTheme = {
  mode: "light" | "dark";
  background: string;
  surface: string;
  card: string;
  text: string;
  textMuted: string;
  border: string;
} & typeof palette;

export const lightTheme: AppTheme = {
  mode: "light",
  background: "#FFFFFF",
  surface: "#F5F5F7",
  card: "#FFFFFF",
  text: "#111114",
  textMuted: "#6B7280",
  border: "#E5E7EB",
  ...palette,
};

export const darkTheme: AppTheme = {
  mode: "dark",
  background: "#0F0F14",
  surface: "#1A1A22",
  card: "#20202A",
  text: "#F5F5F7",
  textMuted: "#9CA3AF",
  border: "#2E2E38",
  ...palette,
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const radius = { sm: 8, md: 12, lg: 20, pill: 999 };
