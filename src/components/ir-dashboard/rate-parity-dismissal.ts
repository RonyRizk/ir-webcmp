import { nextRateParityRun } from '@/components/ir-rate-parity-alert/utils';

const COOKIE_PREFIX = 'ir_rate_parity_dismissed_';

/** Whether the hotel hid the property's rate parity alert until the next run (the cookie expires when that run starts). */
export function isRateParityAlertDismissed(propertyId: number): boolean {
  const name = `${COOKIE_PREFIX}${propertyId}`;
  return document.cookie.split(';').some(cookie => cookie.trim().split('=')[0] === name);
}

/** Hides the property's rate parity alert, on every PMS page, until the next Thursday run. */
export function dismissRateParityAlertUntilNextRun(propertyId: number, now: Date = new Date()) {
  document.cookie = `${COOKIE_PREFIX}${propertyId}=1; expires=${nextRateParityRun(now).toUTCString()}; path=/; SameSite=Lax`;
}
