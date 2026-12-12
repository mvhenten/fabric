import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"

import { COLOR_THEMES, type ColorTheme, type ThemeChoice, useTheme } from "../theme.tsx"

// Preferences: each setting saves the moment it changes. There is no "save all" button.
export function Settings() {
  const { choice, choose, colorTheme, chooseColorTheme } = useTheme()
  return (
    <div className="grid max-w-sm gap-5">
      <Field>
        <FieldLabel htmlFor="color-theme">Theme</FieldLabel>
        <FieldDescription>The colour palette and type, independent of light or dark mode.</FieldDescription>
        <select
          id="color-theme"
          value={colorTheme}
          onChange={(event) => chooseColorTheme(event.target.value as ColorTheme)}
          className="h-9 rounded-md border border-input bg-card px-3 text-sm"
        >
          {COLOR_THEMES.map((theme) => (
            <option key={theme.value} value={theme.value}>{theme.label}</option>
          ))}
        </select>
      </Field>
      <Field>
        <FieldLabel htmlFor="mode">Mode</FieldLabel>
        <FieldDescription>System follows your device's light or dark setting.</FieldDescription>
        <select
          id="mode"
          value={choice}
          onChange={(event) => choose(event.target.value as ThemeChoice)}
          className="h-9 rounded-md border border-input bg-card px-3 text-sm"
        >
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </Field>
    </div>
  )
}
