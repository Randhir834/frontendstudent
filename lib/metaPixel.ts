/**
 * Meta Pixel integration.
 *
 * Privacy rules enforced here:
 *  - The pixel only loads after the visitor accepts marketing cookies.
 *  - It only runs on parent-facing marketing pages (see isParentFacingPath);
 *    never in the student portal, dashboard, auth, checkout or payment pages.
 *  - autoConfig is disabled, so Meta does not auto-collect button text, form
 *    fields or page metadata, and no advanced matching data is ever sent.
 *  - Conversion helpers accept NO personal data: only fixed event labels.
 *    Never pass names, emails, phone numbers, child details or free-text
 *    messages to any function in this file.
 */

import { getMarketingConsent } from './consent';

export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || '4125892211053620';

export const META_PIXEL_ENABLED =
  process.env.NODE_ENV === 'production' || process.env.NEXT_PUBLIC_META_PIXEL_ENABLED === 'true';

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[];
  push: Fbq;
  loaded: boolean;
  version: string;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

/** Parent-facing marketing pages where the pixel may run. */
const PARENT_FACING_EXACT = ['/', '/courses', '/course-finder', '/course-finder/results', '/about', '/blog'];
const PARENT_FACING_PREFIXES = ['/courses/', '/course/', '/blog/'];

export function isParentFacingPath(pathname: string | null): boolean {
  if (!pathname) return false;
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  return PARENT_FACING_EXACT.includes(path) || PARENT_FACING_PREFIXES.some((p) => path.startsWith(p));
}

/** Injects Meta's base pixel code once and initialises it (no PageView here). */
export function loadMetaPixel(): void {
  if (typeof window === 'undefined' || window.fbq) return;

  // Meta Pixel base code (equivalent to the standard fbevents.js snippet).
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  } as Fbq;
  window.fbq = fbq;
  if (!window._fbq) window._fbq = fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.queue = [];

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(script);

  // Disable automatic event setup / metadata scraping (protects form contents).
  fbq('set', 'autoConfig', false, META_PIXEL_ID);
  fbq('consent', 'grant');
  // Init with NO user data: no advanced matching.
  fbq('init', META_PIXEL_ID);
}

export function revokeMetaPixelConsent(): void {
  if (typeof window !== 'undefined' && window.fbq) window.fbq('consent', 'revoke');
}

export function grantMetaPixelConsent(): void {
  if (typeof window !== 'undefined' && window.fbq) window.fbq('consent', 'grant');
}

function canTrack(): boolean {
  return (
    META_PIXEL_ENABLED &&
    typeof window !== 'undefined' &&
    typeof window.fbq === 'function' &&
    getMarketingConsent() === 'granted'
  );
}

export function trackMetaPageView(): void {
  if (canTrack()) window.fbq!('track', 'PageView');
}

/**
 * Conversion: a parent enquiry was successfully submitted.
 * Standard event "Lead". Fixed, non-personal parameters only.
 */
export function trackParentEnquiry(enquiryType: 'trial' | 'general'): void {
  if (!canTrack()) return;
  window.fbq!('track', 'Lead', {
    content_name: enquiryType === 'trial' ? 'Free Trial Class Request' : 'Parent Enquiry',
    content_category: enquiryType === 'trial' ? 'trial_class' : 'general_enquiry',
  });
}

/**
 * Conversion: a free trial class was successfully booked.
 * Standard event "Schedule". Fixed, non-personal parameters only.
 */
export function trackTrialClassBooking(): void {
  if (!canTrack()) return;
  window.fbq!('track', 'Schedule', {
    content_name: 'Free Trial Class',
    content_category: 'trial_class',
  });
}
