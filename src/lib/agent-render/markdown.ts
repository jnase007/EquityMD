import { SITE_URL } from "./constants.ts";
import { absoluteUrl } from "./html.ts";

function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'");
}

function stripTags(html: string): string {
  return decodeEntities(html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

export function htmlToMarkdown(html: string, canonical: string): string {
  let source = html;
  const prerender = source.match(/<div data-agent-prerender="true">([\s\S]*?)<\/div>\s*(?:<nav|<\/div>)/);
  const root = source.match(/<div id="root">([\s\S]*?)<\/div>\s*(?:<!--|<script)/);
  if (prerender) source = prerender[1];
  else if (root) source = root[1];

  source = source
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<svg[\s\S]*?<\/svg>/gi, "")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, "");

  source = source.replace(/<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, (_m, href, text) => {
    const label = stripTags(text) || href;
    return `[${label}](${absoluteUrl(href, canonical)})`;
  });

  source = source
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, (_m, text) => `\n# ${stripTags(text)}\n`)
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, (_m, text) => `\n## ${stripTags(text)}\n`)
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, (_m, text) => `\n### ${stripTags(text)}\n`)
    .replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, (_m, text) => `\n#### ${stripTags(text)}\n`)
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_m, text) => `- ${stripTags(text)}\n`)
    .replace(/<\/(p|div|section|article|ul|ol|nav|main|header|footer)>/gi, "\n\n")
    .replace(/<br\s*\/?>/gi, "\n");

  const markdown = decodeEntities(source.replace(/<[^>]+>/g, " "))
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return `${markdown}\n\n${canonical || SITE_URL}\n`;
}
