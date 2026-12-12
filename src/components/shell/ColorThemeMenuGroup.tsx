import {
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";

import { COLOR_THEMES, type ColorTheme } from "../../lib/color-theme";
import { useColorTheme } from "../../lib/use-color-theme";

// The colour theme and light/dark mode are separate choices in every account menu.
export function ColorThemeMenuGroup() {
  const [theme, choose] = useColorTheme();
  return (
    <DropdownMenuGroup>
      <DropdownMenuLabel>Theme</DropdownMenuLabel>
      <DropdownMenuRadioGroup value={theme} onValueChange={(value) => choose(value as ColorTheme)}>
        {COLOR_THEMES.map((item) => (
          <DropdownMenuRadioItem key={item.value} value={item.value}>
            {item.label}
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>
    </DropdownMenuGroup>
  );
}
