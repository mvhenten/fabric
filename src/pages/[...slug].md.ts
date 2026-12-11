import type { APIRoute, GetStaticPaths, InferGetStaticPropsType } from "astro";
import { getCollection } from "astro:content";
import { toMarkdown } from "../lib/markdown";

// Every page is also served as raw markdown at its path plus .md.
export const getStaticPaths = (async () =>
  (await getCollection("docs")).map((entry) => ({ params: { slug: entry.id }, props: { entry } }))) satisfies GetStaticPaths;

type Props = InferGetStaticPropsType<typeof getStaticPaths>;

export const GET: APIRoute<Props> = ({ props }) =>
  new Response(toMarkdown(props.entry), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
