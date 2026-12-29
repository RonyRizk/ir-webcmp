import { z } from 'zod';
import { PoiBaseSchema } from '@/services/countries/types';
import { normalizeNumericInput } from '@/utils/number';

const CoordinatesSchema = PoiBaseSchema.pick({ latitude: true, longitude: true });
export type Coordinates = z.infer<typeof CoordinatesSchema>;
type Axis = keyof Coordinates;

/** Reads a typed latitude or longitude. Null when it is not a number. */
export function parseCoordinate(text: string): number | null {
  const normalized = normalizeNumericInput(text).trim().replace(',', '.');
  const value = Number(normalized);
  return normalized === '' || Number.isNaN(value) ? null : value;
}

/** Google Maps with a pin at the coordinates. Empty while they are not a place. */
export function getGoogleMapsUrl(coordinates: Partial<Coordinates>): string {
  const { success, data } = CoordinatesSchema.safeParse(coordinates);
  return success ? `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query: `${data.latitude},${data.longitude}` })}` : '';
}

const NUMBER = String.raw`(-?\d{1,3}(?:\.\d+)?)`;
const DECIMAL = String.raw`(-?\d{1,3}\.\d+)`;
/** As Google Maps copies them: "33.8938, 35.5018". Without the space both need decimals, since "33,89" may be a single number. */
const COPIED_PAIR = [new RegExp(`^\\(?${NUMBER},\\s+${NUMBER}\\)?$`), new RegExp(`^\\(?${DECIMAL},${DECIMAL}\\)?$`)];
/** One part of a link, such as "33.8938,35.5018" or "loc:33.8938,35.5018(Beirut)". */
const LINK_PAIR = new RegExp(`^(?:loc:)?\\s*${NUMBER}\\s*,\\s*${NUMBER}\\s*(?:$|\\()`);
/** The pin of a place. A link may go through several: the last one is the place it shows. */
const LINK_PIN = new RegExp(`!3d${NUMBER}!4d${NUMBER}`, 'g');
/** The middle of the map. */
const LINK_VIEW = new RegExp(`/@${NUMBER},${NUMBER},`);
const GOOGLE_HOST = /^(?:www\.|maps\.)?google\.[a-z]{2,3}(?:\.[a-z]{2})?$/;

function matchGoogleMapsUrl(text: string): RegExpMatchArray | null | undefined {
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    if (!GOOGLE_HOST.test(url.hostname)) return null;
    const path = decodeURIComponent(url.pathname);
    const matchParam = (name: string) => LINK_PAIR.exec(url.searchParams.get(name) ?? '');
    // Directions go through several places. Only the destination is one the user can have meant.
    if (path.includes('/dir/')) return matchParam('destination');
    return (
      [...decodeURIComponent(url.href).matchAll(LINK_PIN)].at(-1) ??
      ['query', 'q', 'll', 'center'].map(matchParam).find(Boolean) ??
      path
        .split('/')
        .map(part => LINK_PAIR.exec(part.replace(/\+/g, ' ')))
        .find(Boolean) ??
      LINK_VIEW.exec(path)
    );
  } catch {
    return null; // Not a link, or a malformed one.
  }
}

/** Reads both coordinates out of a Google Maps link, or out of the text Google Maps copies. */
export function parseCoordinates(text: string): Coordinates | null {
  const normalized = normalizeNumericInput(text).trim();
  const match = COPIED_PAIR.map(pattern => pattern.exec(normalized)).find(Boolean) ?? matchGoogleMapsUrl(normalized);
  if (!match) return null;
  return CoordinatesSchema.safeParse({ latitude: Number(match[1]), longitude: Number(match[2]) }).data ?? null;
}

export const isLink = (text: string): boolean => /^\s*(?:https?:\/\/|(?:www\.|maps\.)?google\.|(?:maps\.app\.)?goo\.gl\/)/i.test(text);

/** Reads the text of one coordinate's cell: that coordinate, or both when it holds a link. Null when it is neither. */
export function parseCoordinateCell(axis: Axis, text: string): Partial<Coordinates> | null {
  const both = parseCoordinates(text);
  if (both) return both;
  const value = parseCoordinate(text);
  return CoordinatesSchema.shape[axis].safeParse(value).success ? { [axis]: value } : null;
}
