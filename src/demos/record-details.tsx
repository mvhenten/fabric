import { DescriptionList } from "@/components/ui/description-list"
import { LogTail } from "@/components/ui/log-tail"

const LOG = [
  "#12 [setup 3/4] RUN npm ci",
  "#12 added 1243 packages, and audited 1244 packages in 38s",
  "#12 npm warn deprecated inflight@1.0.6: This module is not supported, and leaks memory. Do not use it. Check out lru-cache if you want a good and tested way to coalesce async requests by a key value.",
  "#13 [setup 4/4] RUN npx playwright install --with-deps chromium",
  "#13 Downloading Chromium 131.0.6778.33 (playwright build v1148) from https://playwright.azureedge.net/builds/chromium/1148/chromium-linux.zip",
  "#13 error: getaddrinfo EAI_AGAIN playwright.azureedge.net",
  "#13 ERROR: process \"/bin/sh -c npx playwright install --with-deps chromium\" did not complete successfully: exit code: 1",
]

// A record's details as label and value rows, and the tail of its log.
export default function RecordDetailsSample() {
  return (
    <div className="grid max-w-xl gap-8 p-6">
      <section className="grid gap-3">
        <h3 className="text-xs tracking-label text-faint uppercase">Description list</h3>
        <DescriptionList
          items={[
            { label: "Started by", value: "A merge to main" },
            {
              label: "Host",
              value: (
                <a className="text-link hover:underline" href="/demos/agent-sandbox-runtime/app/?section=hosts&host=ams-metal-01">
                  ams-metal-01
                </a>
              ),
            },
            { label: "Started", value: "22 Dec, 09:41" },
            { label: "Commit", value: <span className="font-mono text-[13px]">main @ 3f9a1c2</span> },
            { label: "Branch", value: <span className="font-mono text-[13px]">release/2026-12-very-long-branch-name-that-wraps</span> },
          ]}
        />
      </section>
      <section className="grid gap-3">
        <h3 className="text-xs tracking-label text-faint uppercase">Log tail</h3>
        <LogTail lines={LOG} label="Build log, last lines" fullLogUrl="https://example.com/build/1234/log" />
      </section>
    </div>
  )
}
