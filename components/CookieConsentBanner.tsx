'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  OPEN_CONSENT_EVENT,
  getMarketingConsent,
  getServerConsentSnapshot,
  setMarketingConsent,
  subscribeConsent,
} from '@/lib/consent';
import { isParentFacingPath } from '@/lib/metaPixel';

const LEGAL_PATHS = ['/cookies', '/privacy', '/privacy-policy', '/terms'];

/** Opt-in banner for marketing cookies, shown on public parent-facing pages. */
export default function CookieConsentBanner() {
  const pathname = usePathname();
  const consent = useSyncExternalStore(subscribeConsent, getMarketingConsent, getServerConsentSnapshot);
  const [reopened, setReopened] = useState(false);
  const visible = consent === 'unset' || reopened;

  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener(OPEN_CONSENT_EVENT, open);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, open);
  }, []);

  const onPublicPage = isParentFacingPath(pathname) || LEGAL_PATHS.includes(pathname ?? '');
  if (!visible || !onPublicPage) return null;

  const choose = (granted: boolean) => {
    setMarketingConsent(granted);
    setReopened(false);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie preferences"
      className="fixed inset-x-0 bottom-0 z-[60] p-3 sm:p-4 safe-bottom"
    >
      <div className="mx-auto max-w-4xl rounded-2xl bg-white shadow-2xl border border-gray-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
        <p className="text-sm text-gray-700 flex-1">
          We use essential cookies to run this site. With your permission, we&apos;d also like to use
          marketing cookies (Meta Pixel) to measure our ads. We never share your child&apos;s details.{' '}
          <Link href="/cookies" className="text-blue-600 hover:underline font-medium">
            Cookie Policy
          </Link>
        </p>
        <div className="flex gap-2 shrink-0">
          <button
            type="button"
            onClick={() => choose(false)}
            className="px-4 py-2 text-sm font-semibold rounded-full border border-gray-300 text-gray-800 hover:bg-gray-50"
          >
            Reject
          </button>
          <button
            type="button"
            onClick={() => choose(true)}
            className="px-4 py-2 text-sm font-semibold rounded-full bg-blue-600 text-white hover:bg-blue-700"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
