export function applyPortfolioTheme(theme: "dark" | "light") {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.classList.toggle("light", theme === "light");
  root.classList.toggle("dark", theme === "dark");
  window.dispatchEvent(new Event("portfolio:theme-change"));
  try { localStorage.setItem("portfolio-theme", theme); } catch {}
}
