export function applyPortfolioTheme(theme: "dark" | "light") {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.classList.toggle("light", theme === "light");
  root.classList.toggle("dark", theme === "dark");
  window.dispatchEvent(new Event("portfolio:theme-change"));
  try { localStorage.setItem("portfolio-theme", theme); } catch {}
}

export function themeRevealRadius(x: number, y: number) {
  const width = Math.max(window.innerWidth, document.documentElement.clientWidth, window.visualViewport?.width ?? 0);
  const height = Math.max(window.innerHeight, document.documentElement.clientHeight, window.visualViewport?.height ?? 0);
  // Leave room for mobile browser UI and subpixel viewport changes during the transition.
  return Math.hypot(Math.max(Math.abs(x), Math.abs(width - x)), Math.max(Math.abs(y), Math.abs(height - y))) * 1.2 + 32;
}
