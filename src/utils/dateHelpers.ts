export function getTodayIsoDate(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

export function formatIsoToDotDate(isoStr: string): string {
  if (!isoStr || !isoStr.includes('-')) return '28.11.2026';
  const [y, m, d] = isoStr.split('-');
  return `${d}.${m}.${y}`;
}

export function computeYesterdayPeriodLabel(isoStr: string): string {
  if (!isoStr || !isoStr.includes('-')) return '01.01.2026 to 27.11.2026';
  const [y, m, d] = isoStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  const py = dt.getFullYear();
  const pm = String(dt.getMonth() + 1).padStart(2, '0');
  const pd = String(dt.getDate()).padStart(2, '0');
  return `01.01.${py} to ${pd}.${pm}.${py}`;
}

export function addOneDayIso(isoStr: string): string {
  const [y, m, d] = isoStr.split('-').map(Number);
  const nextDt = new Date(y, m - 1, d);
  nextDt.setDate(nextDt.getDate() + 1);
  return `${nextDt.getFullYear()}-${String(nextDt.getMonth() + 1).padStart(2, '0')}-${String(
    nextDt.getDate()
  ).padStart(2, '0')}`;
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function isRunningInIframe(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export const yieldFrame = (): Promise<void> => new Promise((r) => setTimeout(r, 16));
