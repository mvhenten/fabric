import { useEffect, useSyncExternalStore } from "react";

import {
  applyColorTheme,
  chooseColorTheme,
  storedColorTheme,
  subscribeColorTheme,
} from "./color-theme";

export function useColorTheme() {
  const theme = useSyncExternalStore(subscribeColorTheme, storedColorTheme, () => "fabric" as const);
  useEffect(() => applyColorTheme(theme), [theme]);
  return [theme, chooseColorTheme] as const;
}
