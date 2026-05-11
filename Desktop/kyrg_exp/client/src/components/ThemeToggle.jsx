import { useState } from "react";
import { getResolvedTheme, setExplicitTheme } from "../theme.js";

export function ThemeToggle() {
  const [theme, setTheme] = useState(getResolvedTheme);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    setExplicitTheme(next);
    setTheme(next);
  };

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-pressed={isDark}
      aria-label={
        isDark ? "Включить светлую тему" : "Включить тёмную тему"
      }
    >
      <span className="theme-toggle__track" aria-hidden>
        <span className="theme-toggle__thumb" />
      </span>
      <span className="theme-toggle__label">
        {isDark ? "Тёмная" : "Светлая"}
      </span>
    </button>
  );
}
