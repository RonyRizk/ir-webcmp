import moment from 'moment';
import { nextRateParityRun } from '@/components/ir-rate-parity-alert/utils';
import type { RateParityAlertItem } from '@/services/system/types';

const STORAGE_PREFIX = 'ir_rate_parity_';
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * What the banner shows of a run: the property's row, null when the run doesn't list it, and when the rates were
 * checked. `runDate` is the run's calendar day (`YYYY-MM-DD`).
 */
export type StoredRateParity = { item: RateParityAlertItem | null; checkedAt: string | null; runDate: string | null };

/**
 * The property's rates kept in this tab, or null when there are none, they can't be read, they were stored `maxAgeDays`
 * ago or more, or a newer run is due. The newer run counts from the run they came from, not from when they were stored:
 * last week's rates, read on a Thursday before the new run lands, are already out of date.
 */
export function readStoredRateParity(propertyId: number, maxAgeDays: number, now: Date = new Date()): StoredRateParity | null {
  try {
    const rates: (StoredRateParity & { storedAt: number }) | null = JSON.parse(sessionStorage.getItem(`${STORAGE_PREFIX}${propertyId}`));
    const isLatestRun = !!rates?.runDate && now < nextRateParityRun(moment(rates.runDate, 'YYYY-MM-DD').toDate());
    return isLatestRun && now.getTime() < rates.storedAt + maxAgeDays * DAY_MS ? rates : null;
  } catch {
    return null;
  }
}

/** Keeps the property's rates in this tab. When session storage is full or blocked, the next visit asks the server again. */
export function storeRateParity(propertyId: number, rates: StoredRateParity) {
  try {
    sessionStorage.setItem(`${STORAGE_PREFIX}${propertyId}`, JSON.stringify({ ...rates, storedAt: Date.now() }));
  } catch (error) {
    console.error('Failed to store the rate parity', error);
  }
}
