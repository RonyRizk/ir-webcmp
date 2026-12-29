import { z } from 'zod';

/** Predefined label for a country's second administrative level, e.g. "Governorate" or "State". */
export const LevelTwoNamingSchema = z.object({
  code: z.string().nonempty(),
  description: z.string(),
});
export type LevelTwoNaming = z.infer<typeof LevelTwoNamingSchema>;

export const CountryCurrencySchema = z.object({
  id: z.number(),
  code: z.string().nonempty(),
});
export type CountryCurrency = z.infer<typeof CountryCurrencySchema>;

const LatitudeSchema = z.number().min(-90).max(90);
const LongitudeSchema = z.number().min(-180).max(180);

/** Point of interest fields, before the "at least one type" rule. Use it for per-field validation. */
export const PoiBaseSchema = z.object({
  /** Negative until the country has been saved. */
  id: z.number().default(-1),
  name: z.string().trim().nonempty(),
  latitude: LatitudeSchema,
  longitude: LongitudeSchema,
  is_pickup_location: z.boolean(),
  /** Marks an area that includes hotels. */
  is_area: z.boolean(),
});
export type Poi = z.infer<typeof PoiBaseSchema>;

export const hasPoiType = (poi: Partial<Poi>): boolean => !!poi.is_pickup_location || !!poi.is_area;

/** What the POI editor accepts. Points of interest saved before a type was required have none, so a city takes those too. */
export const PoiSchema = PoiBaseSchema.refine(hasPoiType);

export const CitySchema = z.object({
  /** Negative until the country has been saved. */
  id: z.number().default(-1),
  name: z.string().trim().nonempty(),
  /** Hours from GMT, or null to follow the country's offset. */
  gmt_offset: z.number().nullable(),
  latitude: LatitudeSchema,
  longitude: LongitudeSchema,
  permalink: z.string().trim().nonempty(),
  pois: z.array(PoiBaseSchema),
});
export type City = z.infer<typeof CitySchema>;

/** A named group of countries. One marketplace can be linked to any number of countries. */
export const MarketplaceSchema = z.object({
  /** Negative until a country linked to it has been saved. */
  id: z.number().default(-1),
  name: z.string().trim().nonempty(),
});
export type Marketplace = z.infer<typeof MarketplaceSchema>;

export const CountrySchema = z.object({
  /** `-1` until the country has been saved. */
  id: z.number().default(-1),
  /** Reference name of the country. */
  ref: z.string().trim().nonempty(),
  english_name: z.string().trim().nonempty(),
  abbreviation: z.string().trim().nonempty(),
  /** Hours from GMT. Fractions are valid, e.g. `5.5` for India. */
  gmt_offset: z.number(),
  currency: CountryCurrencySchema,
  phone_prefix: z.string().trim().nonempty(),
  level_two_naming: LevelTwoNamingSchema.nullable(),
  cities: z.array(CitySchema),
  marketplaces: z.array(MarketplaceSchema),
});
export type Country = z.infer<typeof CountrySchema>;
