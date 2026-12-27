export function formatMinimumShort(amount?: number | null): string {
  const value = Number(amount || 0);
  if (!Number.isFinite(value) || value <= 0) return 'Min. not listed';
  if (value >= 1_000_000) {
    const millions = value / 1_000_000;
    const text = Number.isInteger(millions) ? millions.toFixed(0) : millions.toFixed(1).replace(/\.0$/, '');
    return `$${text}M min`;
  }
  if (value >= 1000) {
    return `$${(value / 1000).toFixed(0)}K min`;
  }
  return `$${value.toLocaleString()} min`;
}
