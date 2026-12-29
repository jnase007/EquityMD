type AcceptEntry = { type: string; q: number };

function parseAccept(header: string | null): AcceptEntry[] {
  if (!header) return [];
  return header
    .split(",")
    .map((part) => {
      const [rawType, ...params] = part.trim().split(";");
      const type = rawType.trim().toLowerCase();
      let q = 1;
      for (const param of params) {
        const [key, value] = param.trim().split("=");
        if (key === "q") {
          const parsed = Number(value);
          if (!Number.isNaN(parsed)) q = parsed;
        }
      }
      return { type, q };
    })
    .filter((entry) => entry.type);
}

function qualityFor(entries: AcceptEntry[], mime: string): number | null {
  const exact = entries.find((entry) => entry.type === mime);
  if (exact) return exact.q;
  const [type] = mime.split("/");
  const wildcard = entries.find((entry) => entry.type === `${type}/*`);
  if (wildcard) return wildcard.q;
  const star = entries.find((entry) => entry.type === "*/*");
  if (star) return star.q;
  return null;
}

/** Serve Markdown only when text/markdown is explicit, q > 0, and q >= text/html. */
export function wantsMarkdown(acceptHeader: string | null): boolean {
  const entries = parseAccept(acceptHeader);
  const markdown = entries.find((entry) => entry.type === "text/markdown");
  if (!markdown || markdown.q <= 0) return false;
  const htmlQ = qualityFor(entries, "text/html");
  if (htmlQ == null) return true;
  return markdown.q >= htmlQ;
}

export function appendAcceptVary(existing: string | null): string {
  const parts = (existing || "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (!parts.some((part) => part.toLowerCase() === "accept")) {
    parts.push("Accept");
  }
  if (!parts.some((part) => part.toLowerCase() === "accept-encoding")) {
    parts.unshift("Accept-Encoding");
  }
  return parts.join(", ");
}
