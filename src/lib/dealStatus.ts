export function isClosingDatePassed(closingDate?: string | null, now = new Date()): boolean {
  if (!closingDate) return false;
  const closing = new Date(closingDate);
  if (Number.isNaN(closing.getTime())) return false;
  return closing.getTime() <= now.getTime();
}

export function isDealEnded(deal: { status?: string | null; closing_date?: string | null }, now = new Date()): boolean {
  const status = (deal.status || '').toLowerCase();
  if (status === 'closed' || status === 'archived') return true;
  return isClosingDatePassed(deal.closing_date, now);
}

export function isDealOpenForInvestment(deal: { status?: string | null; closing_date?: string | null }, now = new Date()): boolean {
  const status = (deal.status || 'active').toLowerCase();
  return status === 'active' && !isClosingDatePassed(deal.closing_date, now);
}

export function dealCardStatus(deal: { status?: string | null; closing_date?: string | null }, now = new Date()): string {
  const status = (deal.status || 'active').toLowerCase();
  if (status === 'closed') return 'closed';
  if (isClosingDatePassed(deal.closing_date, now) && status === 'active') return 'ended';
  return status;
}
