import type { CollectionEntry } from "astro:content";
import { demoSource } from "./demos";

// A page as plain markdown for agents: MDX imports dropped, and each live sample
// moved to the end as its source code, so the prose comes first.
const SAMPLE = /<Sample file="([\w-]+)">[\s\S]*?<\/Sample>\n*/g;

export const toMarkdown = (entry: CollectionEntry<"docs">): string => {
  const source = (entry.body ?? "").replace(/^import .*;?\n/gm, "");
  const samples = [...source.matchAll(SAMPLE)].map(
    ([, file]) => `Live sample, \`src/demos/${file}.tsx\`:\n\n\`\`\`tsx\n${demoSource(file).trimEnd()}\n\`\`\``,
  );
  const body = [source.replace(SAMPLE, "").trim(), ...(samples.length ? ["## Sample", ...samples] : [])].join("\n\n");
  return `# ${entry.data.title}\n\n> ${entry.data.description}\n\n${body}\n`;
};

// The absolute URL of a page, as HTML or as raw markdown.
export const pageUrl = (id: string, site: URL, raw = false): string => {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const path = id === "index" ? "" : id;
  return new URL(raw ? `${base}/${id}.md` : `${base}/${path}${path ? "/" : ""}`, site).href;
};
