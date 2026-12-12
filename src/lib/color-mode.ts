import { useEffect, useSyncExternalStore } from "react";

export const COLOR_MODE_KEY = "starlight-theme";
const COLOR_MODE_EVENT = "fabric-color-mode-change";

export type ColorMode = "auto" | "light" | "dark";

export function storedColorMode(): ColorMode {
  const mode = localStorage.getItem(COLOR_MODE_KEY);
  return mode === "light" || mode === "dark" ? mode : "auto";
}

export function applyColorMode(mode: ColorMode): void {
  const light = mode === "light" || (mode === "auto" && window.matchMedia("(prefers-color-scheme: light)").matches);
  document.documentElement.dataset.theme = light ? "light" : "dark";
}

export function chooseColorMode(mode: ColorMode): void {
  localStorage.setItem(COLOR_MODE_KEY, mode === "auto" ? "" : mode);
  applyColorMode(mode);
  window.dispatchEvent(new Event(COLOR_MODE_EVENT));
}

function subscribe(change: () => void): () => void {
  const sync = () => {
    applyColorMode(storedColorMode());
    change();
  };
  const storage = (event: StorageEvent) => {
    if (event.key === COLOR_MODE_KEY || event.key === null) sync();
  };
  const media = window.matchMedia("(prefers-color-scheme: light)");
  const system = () => {
    if (storedColorMode() === "auto") sync();
  };
  window.addEventListener(COLOR_MODE_EVENT, sync);
  window.addEventListener("storage", storage);
  media.addEventListener("change", system);
  return () => {
    window.removeEventListener(COLOR_MODE_EVENT, sync);
    window.removeEventListener("storage", storage);
    media.removeEventListener("change", system);
  };
}

export function useColorMode() {
  const mode = useSyncExternalStore(subscribe, storedColorMode, () => "auto" as const);
  useEffect(() => applyColorMode(mode), [mode]);
  return [mode, chooseColorMode] as const;
}
