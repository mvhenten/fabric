import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { DEMO_APPS } from "../lib/demo-apps.mjs";
import { pageUrl } from "../lib/markdown";

// The index an agent reads first: every page as raw markdown, with one line on what it holds.
const SECTIONS: Array<[string, string]> = [
  ["", "Start here"],
  ["foundations", "Foundations"],
  ["rules", "Rules and patterns"],
  ["components", "Components"],
  ["building", "Building"],
];

export const GET: APIRoute = async ({ site }) => {
  if (site === undefined) throw new Error("astro.config.mjs must set site");
  const entries = await getCollection("docs");
  const section = (id: string) => (id.includes("/") ? id.split("/")[0] : "");
  const order = (entry: (typeof entries)[number]) => entry.data.sidebar.order ?? 100;
  const lines = [
    "# Fabric",
    "",
    "> A design system: design tokens, UI rules, a page per component with a live sample, the preferred stack, testing, and a starter kit.",
    "",
    "Every page below is plain markdown. Read only the pages the task needs. Every HTML page on the site has its markdown at the same path with .md added, and a page's markdown includes the source of its live sample.",
    "",
  ];
  for (const [key, label] of SECTIONS) {
    const pages = entries
      .filter((entry) => section(entry.id) === key)
      .sort((a, b) => order(a) - order(b) || a.data.title.localeCompare(b.data.title));
    lines.push(`## ${label}`, "");
    for (const page of pages) lines.push(`- [${page.data.title}](${pageUrl(page.id, site, true)}): ${page.data.description}`);
    lines.push("");
  }
  lines.push("## Demos", "", "Whole apps built from these parts. Each is an HTML page.", "");
  for (const demo of DEMO_APPS) lines.push(`- [${demo.label}](${new URL(demo.link, site).href})`);
  lines.push("");
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
