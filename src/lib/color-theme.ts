export const COLOR_THEME_KEY = "fabric-color-theme";
export const COLOR_THEME_EVENT = "fabric-color-theme-change";

export const COLOR_THEMES = [
  { value: "fabric", label: "Fabric" },
  { value: "normandy", label: "Normandy" },
] as const;

export type ColorTheme = (typeof COLOR_THEMES)[number]["value"];

export function storedColorTheme(): ColorTheme {
  return localStorage.getItem(COLOR_THEME_KEY) === "normandy" ? "normandy" : "fabric";
}

export function applyColorTheme(theme: ColorTheme): void {
  if (theme === "normandy") document.documentElement.dataset.colorTheme = theme;
  else delete document.documentElement.dataset.colorTheme;
  document.querySelectorAll<HTMLSelectElement>("fabric-theme-select select").forEach((select) => {
    select.value = theme;
  });
}

export function chooseColorTheme(theme: ColorTheme): void {
  localStorage.setItem(COLOR_THEME_KEY, theme);
  applyColorTheme(theme);
  window.dispatchEvent(new Event(COLOR_THEME_EVENT));
}

// The custom event synchronises controls in this window. The storage event also
// reaches embedded demos and other tabs, so they follow the viewer's saved pick.
export function subscribeColorTheme(change: (theme: ColorTheme) => void): () => void {
  const sync = () => {
    const theme = storedColorTheme();
    applyColorTheme(theme);
    change(theme);
  };
  const storage = (event: StorageEvent) => {
    if (event.key === COLOR_THEME_KEY || event.key === null) sync();
  };
  window.addEventListener(COLOR_THEME_EVENT, sync);
  window.addEventListener("storage", storage);
  return () => {
    window.removeEventListener(COLOR_THEME_EVENT, sync);
    window.removeEventListener("storage", storage);
  };
}
