import type { CountryCurrency, LevelTwoNaming, Marketplace } from '@/services/countries';

/** Predefined lists the country form picks from. */
export interface CountrySetup {
  currencies: CountryCurrency[];
  levelTwoNamings: LevelTwoNaming[];
  /** In hours, e.g. `-3`. */
  gmtOffsets: number[];
  /** Every saved marketplace, linked to a country or not. */
  marketplaces: Marketplace[];
}
