'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { getMarketingConsent, getServerConsentSnapshot, subscribeConsent } from '@/lib/consent';
import {
  META_PIXEL_ENABLED,
  grantMetaPixelConsent,
  isParentFacingPath,
  loadMetaPixel,
  revokeMetaPixelConsent,
  trackMetaPageView,
} from '@/lib/metaPixel';

/**
 * Loads the Meta Pixel on parent-facing pages once marketing consent is granted,
 * and sends a PageView on each client-side navigation between those pages.
 */
export default function MetaPixel() {
  const pathname = usePathname();
  const consent = useSyncExternalStore(subscribeConsent, getMarketingConsent, getServerConsentSnapshot);
  const lastTrackedPath = useRef<string | null>(null);

  // Propagate a later revoke/grant to an already-loaded pixel.
  useEffect(() => {
    if (consent === 'granted') grantMetaPixelConsent();
    else if (consent === 'denied') revokeMetaPixelConsent();
  }, [consent]);

  useEffect(() => {
    if (!META_PIXEL_ENABLED || consent !== 'granted' || !isParentFacingPath(pathname)) return;
    loadMetaPixel();
    if (lastTrackedPath.current !== pathname) {
      lastTrackedPath.current = pathname;
      trackMetaPageView();
    }
  }, [pathname, consent]);

  return null;
}
