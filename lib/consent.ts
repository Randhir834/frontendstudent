/**
 * Cookie consent store (client-side).
 *
 * Marketing cookies (Meta Pixel) are opt-in: nothing marketing-related loads
 * until the visitor explicitly accepts. The choice is stored in localStorage
 * and broadcast via a window event so loaders can react without a reload.
 */

export type ConsentStatus = 'granted' | 'denied' | 'unset';

const STORAGE_KEY = 'playfit_cookie_consent_v1';
export const CONSENT_EVENT = 'playfit:consent-change';
export const OPEN_CONSENT_EVENT = 'playfit:open-consent';

interface StoredConsent {
  marketing: boolean;
  updatedAt: string;
}

export function getMarketingConsent(): ConsentStatus {
  if (typeof window === 'undefined') return 'unset';
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return 'unset';
    const parsed = JSON.parse(raw) as StoredConsent;
    return parsed.marketing ? 'granted' : 'denied';
  } catch {
    return 'unset';
  }
}

export function setMarketingConsent(granted: boolean): void {
  if (typeof window === 'undefined') return;
  const value: StoredConsent = { marketing: granted, updatedAt: new Date().toISOString() };
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Storage unavailable (private mode etc.) – choice applies to this page view only.
  }
  window.dispatchEvent(new CustomEvent<ConsentStatus>(CONSENT_EVENT, { detail: granted ? 'granted' : 'denied' }));
}

/** Re-open the consent banner so visitors can change their choice. */
export function openConsentPreferences(): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new Event(OPEN_CONSENT_EVENT));
}

/** Subscribe to consent changes (for useSyncExternalStore). */
export function subscribeConsent(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) onChange();
  };
  window.addEventListener(CONSENT_EVENT, onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(CONSENT_EVENT, onChange);
    window.removeEventListener('storage', onStorage);
  };
}

/** Server/hydration snapshot: consent is unknown until the client reads storage. */
export function getServerConsentSnapshot(): ConsentStatus | null {
  return null;
}
