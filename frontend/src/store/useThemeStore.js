import { create } from "zustand";

export const useThemeStore = create((set, get) => ({
  theme: localStorage.getItem("bookmark-theme") || "coffee",
  setTheme: (theme) => {
    localStorage.setItem("bookmark-theme", theme);
    set({ theme });
  },
  toggleDarkMode: () => {
    const { theme } = get();
    // Map of light ↔ dark theme pairs
    const lightThemes = ["light", "cupcake", "bumblebee", "emerald", "corporate", "garden", "lofi", "pastel", "fantasy", "wireframe", "cmyk", "autumn", "lemonade", "nord", "acid"];
    const isLight = lightThemes.includes(theme);
    const newTheme = isLight ? "night" : "light";
    localStorage.setItem("bookmark-theme", newTheme);
    set({ theme: newTheme });
  },
  isDark: () => {
    const { theme } = get();
    const lightThemes = ["light", "cupcake", "bumblebee", "emerald", "corporate", "garden", "lofi", "pastel", "fantasy", "wireframe", "cmyk", "autumn", "lemonade", "nord", "acid"];
    return !lightThemes.includes(theme);
  },
}));
