export const THEME_KEY = "kyrg-theme";

export function getResolvedTheme() {
  if (typeof window === "undefined") return "light";
  const stored = localStorage.getItem(THEME_KEY);
  if (stored === "dark" || stored === "light") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function initTheme() {
  document.documentElement.dataset.theme = getResolvedTheme();
}

/** Сохраняет явный выбор пользователя и применяет тему */
export function setExplicitTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(THEME_KEY, theme);
}
