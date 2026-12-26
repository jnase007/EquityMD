const STATE_ALIASES: Record<string, string> = {
  alabama: 'AL', alaska: 'AK', arizona: 'AZ', arkansas: 'AR', california: 'CA',
  colorado: 'CO', connecticut: 'CT', delaware: 'DE', florida: 'FL', georgia: 'GA',
  hawaii: 'HI', idaho: 'ID', illinois: 'IL', indiana: 'IN', iowa: 'IA',
  kansas: 'KS', kentucky: 'KY', louisiana: 'LA', maine: 'ME', maryland: 'MD',
  massachusetts: 'MA', michigan: 'MI', minnesota: 'MN', mississippi: 'MS',
  missouri: 'MO', montana: 'MT', nebraska: 'NE', nevada: 'NV',
  'new hampshire': 'NH', 'new jersey': 'NJ', 'new mexico': 'NM', 'new york': 'NY',
  'north carolina': 'NC', 'north dakota': 'ND', ohio: 'OH', oklahoma: 'OK',
  oregon: 'OR', pennsylvania: 'PA', 'rhode island': 'RI', 'south carolina': 'SC',
  'south dakota': 'SD', tennessee: 'TN', texas: 'TX', utah: 'UT', vermont: 'VT',
  virginia: 'VA', washington: 'WA', 'west virginia': 'WV', wisconsin: 'WI',
  wyoming: 'WY', 'district of columbia': 'DC',
};

const PLACEHOLDER_VALUES = new Set(['unknown', 'n/a', 'na', 'tbd', 'none', 'null', '-']);

export function cleanText(value?: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || PLACEHOLDER_VALUES.has(trimmed.toLowerCase())) return null;
  return trimmed;
}

export function normalizeState(value?: string | null): string | null {
  const cleaned = cleanText(value);
  if (!cleaned) return null;
  if (cleaned.length === 2) return cleaned.toUpperCase();
  return STATE_ALIASES[cleaned.toLowerCase()] || cleaned;
}

export function statesMatch(left?: string | null, right?: string | null): boolean {
  const a = normalizeState(left);
  const b = normalizeState(right);
  return Boolean(a && b && a === b);
}

export function formatLocation(city?: string | null, state?: string | null): string | null {
  const cleanCity = cleanText(city);
  const cleanState = cleanText(state);
  if (cleanCity && cleanState) return `${cleanCity}, ${cleanState}`;
  return cleanCity || cleanState;
}

export function formatDealVolume(volume?: number | null): string | null {
  if (volume == null || Number.isNaN(Number(volume)) || Number(volume) <= 0) return null;
  const amount = Number(volume);
  if (amount >= 1_000_000_000_000) {
    const trillions = amount / 1_000_000_000_000;
    return `$${trillions >= 10 ? trillions.toFixed(0) : trillions.toFixed(1).replace(/\.0$/, '')}T`;
  }
  if (amount >= 1_000_000_000) {
    const billions = amount / 1_000_000_000;
    return `$${billions >= 10 ? billions.toFixed(0) : billions.toFixed(1).replace(/\.0$/, '')}B`;
  }
  if (amount >= 1_000_000) {
    const millions = amount / 1_000_000;
    return `$${millions >= 10 ? millions.toFixed(0) : millions.toFixed(1).replace(/\.0$/, '')}M`;
  }
  return `$${amount.toLocaleString()}`;
}

export function formatMinInvestment(amount?: number | null): string | null {
  if (amount == null || Number(amount) <= 0) return null;
  return `$${Number(amount).toLocaleString()}`;
}

export function hasListedRating(rating?: number | null, reviews?: number | null): boolean {
  return Number(rating) > 0 && Number(reviews) > 0;
}

export function listedDescription(description?: string | null): string | null {
  const cleaned = cleanText(description);
  if (!cleaned) return null;
  return cleaned;
}

export function canonicalLabel(value?: string | null): string | null {
  const cleaned = cleanText(value);
  if (!cleaned) return null;
  return cleaned.replace(/\s+/g, ' ');
}

export function uniqueLabels(values?: Array<string | null | undefined> | null, limit = 4): string[] {
  const seen = new Set<string>();
  const labels: string[] = [];
  for (const value of values || []) {
    const cleaned = canonicalLabel(value);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    labels.push(cleaned);
    if (labels.length >= limit) break;
  }
  return labels;
}

export function listingCompleteness(record: {
  claimed_by?: string | null;
  city?: string | null;
  state?: string | null;
  company_description?: string | null;
  website_url?: string | null;
  verification_status?: string | null;
  total_deal_volume?: number | null;
}): number {
  let score = 0;
  if (record.claimed_by) score += 8;
  if (cleanText(record.city)) score += 4;
  if (cleanText(record.state)) score += 4;
  if (cleanText(record.company_description)) score += 3;
  if (cleanText(record.website_url)) score += 2;
  if (record.verification_status === 'verified' || record.verification_status === 'premier') score += 2;
  if (Number(record.total_deal_volume) > 0) score += 1;
  return score;
}

export function duplicateKey(record: {
  company_name?: string | null;
  slug?: string | null;
  website_url?: string | null;
}): string {
  const slug = cleanText(record.slug)?.toLowerCase();
  if (slug) return `slug:${slug}`;
  const name = cleanText(record.company_name)?.toLowerCase() || '';
  const website = cleanText(record.website_url)?.toLowerCase().replace(/\/$/, '') || '';
  return `name:${name}|${website}`;
}

const HIDDEN_NON_DIRECTORY_NAMES = new Set([
  'brandastic inc',
  'brandastic inc v 2',
  'growit, inc.',
]);

export function isDirectoryEligible(record: {
  company_name?: string | null;
  city?: string | null;
  state?: string | null;
  company_description?: string | null;
  website_url?: string | null;
  verification_status?: string | null;
}, activeDealCount = 0): boolean {
  const name = cleanText(record.company_name);
  if (!name || name.length < 3) return false;
  if (HIDDEN_NON_DIRECTORY_NAMES.has(name.toLowerCase())) return false;
  if (record.verification_status === 'verified' || record.verification_status === 'premier') return true;
  const hasLocation = Boolean(formatLocation(record.city, record.state));
  const hasIdentity = Boolean(cleanText(record.company_description) || cleanText(record.website_url));
  return activeDealCount > 0 || (hasLocation && hasIdentity);
}
