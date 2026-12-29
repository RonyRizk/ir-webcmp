import type { ICountry } from '@/models/IBooking';
import { normalizeNumericInput } from '@/utils/number';

export type CountrySearch = (query: string) => ICountry[];

/** Lower case, without accents, so `curacao` finds `Curaçao`. */
const fold = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Prepares the list once, so that each key only compares strings. */
export function createCountrySearch(countries: ICountry[]): CountrySearch {
  const entries = countries.map(country => ({
    country,
    name: fold(country.name ?? ''),
    code: (country.code ?? '').toLowerCase(),
    dial: (country.phone_prefix ?? '').replace(/\D/g, ''),
  }));

  return query => {
    const text = fold(normalizeNumericInput(query)).trim();
    if (!text) return countries;
    if (/^[+\d]/.test(text)) {
      const digits = text.replace(/\D/g, '').replace(/^00/, '');
      return entries.filter(entry => entry.dial.startsWith(digits)).map(entry => entry.country);
    }
    // Closest first: the ISO code, then names that start with the text, then names that contain it.
    const ranked: ICountry[][] = [[], [], []];
    for (const { country, name, code } of entries) {
      if (code === text) ranked[0].push(country);
      else if (name.startsWith(text)) ranked[1].push(country);
      else if (name.includes(text)) ranked[2].push(country);
    }
    return ranked.flat();
  };
}
