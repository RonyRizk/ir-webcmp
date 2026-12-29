import { CitySchema, CountrySchema, MarketplaceSchema, PoiSchema } from './types';

const poi = { id: -1, name: 'Beirut Airport', latitude: 33.8209, longitude: 35.4884, is_pickup_location: true, is_area: false };
const city = { id: -1, name: 'Beirut', gmt_offset: null, latitude: 33.8938, longitude: 35.5018, permalink: 'beirut', pois: [] };
const marketplace = { id: -1, name: 'Middle East' };
const country = {
  id: -1,
  ref: 'Liban',
  english_name: 'Lebanon',
  abbreviation: 'LB',
  gmt_offset: 2,
  currency: { id: 1, code: 'USD' },
  phone_prefix: '+961',
  level_two_naming: null,
  cities: [],
  marketplaces: [],
};

const accepts = (schema: { safeParse: (value: unknown) => { success: boolean } }, value: unknown) => schema.safeParse(value).success;

describe('PoiSchema', () => {
  it('needs at least one of pick-up location and area', () => {
    expect(accepts(PoiSchema, { ...poi, is_pickup_location: false, is_area: false })).toBe(false);
    expect(accepts(PoiSchema, { ...poi, is_pickup_location: true, is_area: false })).toBe(true);
    expect(accepts(PoiSchema, { ...poi, is_pickup_location: false, is_area: true })).toBe(true);
    expect(accepts(PoiSchema, { ...poi, is_pickup_location: true, is_area: true })).toBe(true);
  });

  it('needs a name and both coordinates', () => {
    expect(accepts(PoiSchema, { ...poi, name: '  ' })).toBe(false);
    expect(accepts(PoiSchema, { ...poi, latitude: null })).toBe(false);
    expect(accepts(PoiSchema, { ...poi, longitude: null })).toBe(false);
  });
});

describe('CitySchema', () => {
  it('keeps coordinates on the globe', () => {
    expect(accepts(CitySchema, { ...city, latitude: 90, longitude: -180 })).toBe(true);
    expect(accepts(CitySchema, { ...city, latitude: 90.1 })).toBe(false);
    expect(accepts(CitySchema, { ...city, longitude: -180.1 })).toBe(false);
  });

  it('accepts the equator and the prime meridian', () => {
    expect(accepts(CitySchema, { ...city, latitude: 0, longitude: 0 })).toBe(true);
  });

  it('can leave the GMT offset to the country, but not the permalink', () => {
    expect(accepts(CitySchema, { ...city, gmt_offset: null })).toBe(true);
    expect(accepts(CitySchema, { ...city, gmt_offset: 5.5 })).toBe(true);
    expect(accepts(CitySchema, { ...city, permalink: '' })).toBe(false);
  });
});

describe('id', () => {
  const withoutId = <T extends { id: number }>({ id: _id, ...rest }: T) => rest;

  [
    { name: 'PoiSchema', schema: PoiSchema, item: poi },
    { name: 'CitySchema', schema: CitySchema, item: city },
    { name: 'MarketplaceSchema', schema: MarketplaceSchema, item: marketplace },
    { name: 'CountrySchema', schema: CountrySchema, item: country },
  ].forEach(({ name, schema, item }) => {
    it(`defaults to -1 in ${name} when it is not given`, () => {
      expect(schema.parse(withoutId(item)).id).toBe(-1);
      expect(schema.parse({ ...item, id: undefined }).id).toBe(-1);
    });

    it(`is kept in ${name} when it is given`, () => {
      expect(schema.parse({ ...item, id: 7 }).id).toBe(7);
      expect(schema.parse({ ...item, id: -3 }).id).toBe(-3);
    });

    it(`has to be a number in ${name}`, () => {
      expect(accepts(schema, { ...item, id: null })).toBe(false);
      expect(accepts(schema, { ...item, id: '7' })).toBe(false);
    });
  });

  it('defaults to -1 in the items nested in a country', () => {
    const parsed = CountrySchema.parse({
      ...withoutId(country),
      cities: [{ ...withoutId(city), pois: [withoutId(poi)] }],
      marketplaces: [withoutId(marketplace)],
    });
    expect(parsed.cities[0].id).toBe(-1);
    expect(parsed.cities[0].pois[0].id).toBe(-1);
    expect(parsed.marketplaces[0].id).toBe(-1);
  });
});
