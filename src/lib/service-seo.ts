import { serviceSeo, type ServiceSeoEntry } from "@/data/serviceSeo";
import { decodeHTML, stripTags } from "@/lib/dom-utils";

export type ResolvedServiceSeo = {
  title: string;
  description: string;
  h1?: string;
  schema?: string;
};

function firstString(...values: unknown[]) {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }
  return "";
}

export function extractJsonLd(schema?: string) {
  if (!schema) return "";
  const match = schema.match(
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/i,
  );
  return (match ? match[1] : schema).trim();
}

export function stripSchemaBlocks(content?: string) {
  if (!content) return "";
  return content
    .replace(/<!--\s*VM_SCHEMA_START\s*-->[\s\S]*?<!--\s*VM_SCHEMA_END\s*-->/gi, "")
    .replace(/<script[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi, "");
}

export function extractSchemaFromContent(content?: string) {
  if (!content) return "";
  const marked = content.match(
    /<!--\s*VM_SCHEMA_START\s*-->([\s\S]*?)<!--\s*VM_SCHEMA_END\s*-->/i,
  );
  if (marked?.[1]) return marked[1].trim();

  const script = content.match(
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/i,
  );
  return script?.[0]?.trim() || "";
}

export function getServiceSeo(
  slug: string,
  wpService?: any,
  staticService?: any,
): ResolvedServiceSeo {
  const fallback: Partial<ServiceSeoEntry> = serviceSeo[slug] || {};
  const acf = wpService?.acf || {};
  const meta = wpService?.meta || {};
  const seo = wpService?.seo || {};
  const content = wpService?.content?.rendered || "";

  const title = firstString(
    seo.title,
    acf.seo_title,
    acf.meta_title,
    acf.vm_seo_title,
    meta.vm_seo_title,
    meta.meta_title,
    fallback.title,
    staticService?.title ? `${decodeHTML(staticService.title)} | VM Softsys` : "",
  );

  const description = firstString(
    seo.description,
    acf.seo_description,
    acf.meta_description,
    acf.vm_seo_description,
    meta.vm_seo_description,
    meta.meta_description,
    fallback.description,
    staticService?.shortDesc,
    staticService?.desc,
    content ? `${decodeHTML(stripTags(stripSchemaBlocks(content))).slice(0, 155)}...` : "",
  );

  const schema = firstString(
    seo.schema,
    acf.schema,
    acf.schema_markup,
    acf.vm_schema,
    meta.vm_schema,
    meta.schema_markup,
    extractSchemaFromContent(content),
    fallback.schema,
  );

  return {
    title,
    description,
    h1: firstString(fallback.h1, wpService?.title?.rendered, staticService?.title),
    schema,
  };
}
