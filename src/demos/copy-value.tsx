import { CopyButton, CopyValues } from "@/components/ui/copy-value"

const API_TOKEN = "sk-fabric-9f27c1e4b8a04d6c"
const WEBHOOK_SECRET = "whsec_4f8a9b2c7d1e6f3a5b9c0d2e8f4a6b1c3d5e7f9a0b2c4d6e8f1a3b5c7d9e2f4a6b"
const CLI_COMMAND = "npx fabric new project --template starter-kit"
const INVITE_CODE = "TRIP-2026-XKCD-42"

// One value with a copy button, and a list of name and value pairs where each
// value can be copied. Click a copy button and it confirms in place.
export default function CopyValueSample() {
  return (
    <div className="grid max-w-xl gap-8 p-6">
      <section className="grid gap-3">
        <h3 className="text-xs tracking-label text-faint uppercase">One value</h3>
        <div className="flex flex-wrap items-center gap-2">
          <code className="min-w-0 flex-1 break-all rounded bg-muted px-1.5 py-0.5 font-mono text-sm">{API_TOKEN}</code>
          <CopyButton value={API_TOKEN} label="API token" withLabel />
        </div>
        <p className="text-dense text-muted-foreground">
          The button confirms in place for a moment. No toast, no banner.
        </p>
      </section>
      <section className="grid gap-3">
        <h3 className="text-xs tracking-label text-faint uppercase">Name and value pairs</h3>
        <CopyValues
          items={[
            { name: "API token", value: API_TOKEN },
            { name: "Webhook signing secret", value: WEBHOOK_SECRET },
            { name: "CLI command", value: CLI_COMMAND },
            { name: "Invite code", value: INVITE_CODE },
          ]}
        />
      </section>
    </div>
  )
}
