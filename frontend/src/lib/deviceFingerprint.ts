/**
 * Простой отпечаток устройства для аудита (userAgent, экран, язык).
 * Не содержит паролей и чувствительных данных.
 */
const STORAGE_KEY = 'merchwork_df';

function hash(s: string): string {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h = (h << 5) - h + c;
    h |= 0;
  }
  return Math.abs(h).toString(36);
}

export function getDeviceFingerprint(): string {
  if (typeof window === 'undefined') return '';
  try {
    const cached = sessionStorage.getItem(STORAGE_KEY);
    if (cached) return cached;
    const parts = [
      navigator.userAgent,
      navigator.language,
      String(screen.width),
      String(screen.height),
      String(screen.colorDepth),
      String(new Date().getTimezoneOffset()),
      navigator.hardwareConcurrency ? String(navigator.hardwareConcurrency) : '',
    ];
    const fingerprint = hash(parts.join('|'));
    sessionStorage.setItem(STORAGE_KEY, fingerprint);
    return fingerprint;
  } catch {
    return '';
  }
}
