import { PageHeader } from "@/components/page-header.tsx"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"

import { type ThemeChoice, useTheme } from "../theme.tsx"

// Preferences: each setting saves the moment it changes. There is no "save all" button.
export function Settings() {
  const { choice, choose } = useTheme()
  return (
    <>
      <PageHeader title="Settings" />
      <Field className="max-w-sm">
        <FieldLabel htmlFor="theme">Theme</FieldLabel>
        <FieldDescription>System follows your device's light or dark setting.</FieldDescription>
        <select
          id="theme"
          value={choice}
          onChange={(event) => choose(event.target.value as ThemeChoice)}
          className="h-9 rounded-md border border-input bg-card px-3 text-sm"
        >
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </Field>
    </>
  )
}
