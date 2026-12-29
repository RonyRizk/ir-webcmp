jest.mock('axios', () => ({
  __esModule: true,
  default: { post: jest.fn() },
}));

const mockedAxios = require('axios').default as { post: jest.Mock };
const { CountriesService } = require('./index') as typeof import('./index');

/** Answers each endpoint the way the gateway does. */
function respond(results: Record<string, unknown>, exception = '') {
  mockedAxios.post.mockImplementation(async (url: string) => ({ data: { ExceptionCode: null, ExceptionMsg: exception, My_Result: results[url] ?? null } }));
}

/** As answered by `Get_Exposed_Countries_Mgmt`. */
const CYPRUS = {
  abbreviation: 'CY',
  cities: [
    {
      gmt_offset: 3,
      id: 73,
      latitude: 34.990972,
      longitude: 34.000298,
      name: 'Ayia Napa',
      permalink: 'ayia-napa',
      pois: [
        { id: 203, is_area: false, is_pickup_location: false, latitude: 34.977754, longitude: 34.048208, name: 'Agioi Anargyroi Church' },
        { id: 99, is_area: true, is_pickup_location: false, latitude: 34.989927, longitude: 33.999847, name: 'Ayia Napa' },
      ],
    },
  ],
  country_ref: 'Kypros',
  currency: { code: 'EUR', id: 3 },
  english_name: 'Cyprus',
  gmt_offset: 3,
  id: 57,
  level_two_naming: { code: 'City', description: 'City' },
  marketplaces: [{ id: 7, name: 'G-Cyprus' }],
  phone_prefix: '+357',
};

describe('CountriesService', () => {
  const service = new CountriesService();

  beforeEach(() => mockedAxios.post.mockReset());

  it('reads the countries with their cities, points of interest and marketplaces', async () => {
    respond({ '/Get_Exposed_Countries_Mgmt': [CYPRUS] });

    const [country] = await service.getCountries();

    expect(country).toMatchObject({ id: 57, ref: 'Kypros', english_name: 'Cyprus', gmt_offset: 3, currency: { id: 3, code: 'EUR' }, marketplaces: [{ id: 7, name: 'G-Cyprus' }] });
    expect(country.cities[0].pois.map(poi => poi.name)).toEqual(['Agioi Anargyroi Church', 'Ayia Napa']);
  });

  it('reads the lists the pickers offer', async () => {
    respond({
      '/Get_Exposed_Gmt_Offsets': [
        { code: '-12', description: '-12' },
        { code: '0', description: '0' },
        { code: '2', description: '+2' },
      ],
      '/Get_Exposed_Level_Two_Namings': [{ code: 'City/Island', description: 'City/Island' }],
      '/Get_Exposed_Currencies': [{ code: 'EUR', id: 3, symbol: '€' }],
      '/Get_Exposed_Marketplaces': [{ id: 58, name: 'Belarus_MP' }],
    });

    await expect(service.getGmtOffsets()).resolves.toEqual([-12, 0, 2]);
    await expect(service.getLevelTwoNamings()).resolves.toEqual([{ code: 'City/Island', description: 'City/Island' }]);
    await expect(service.getCurrencies()).resolves.toMatchObject([{ id: 3, code: 'EUR' }]);
    await expect(service.getMarketplaces()).resolves.toEqual([{ id: 58, name: 'Belarus_MP' }]);
  });

  it('fails with the message of the backend when it refuses', async () => {
    respond({}, 'Unauthorized: Super Admin access is required.');

    await expect(service.getCountries()).rejects.toThrow('Unauthorized: Super Admin access is required.');
    await expect(service.getMarketplaces()).rejects.toThrow('Unauthorized: Super Admin access is required.');
  });

  it('saves a country whole, in the shape the backend expects', async () => {
    respond({ '/Save_Exposed_Country': { ...CYPRUS, id: 900 } });
    const { country_ref: _ref, cities, ...fields } = CYPRUS;

    const saved = await service.saveCountry({
      ...fields,
      id: -1,
      ref: ' Kypros ',
      // The currencies list has a symbol too, which is not part of a country.
      currency: { id: 3, code: 'EUR', symbol: '€' } as { id: number; code: string },
      // Its first point of interest has no type, like most of those saved before a type was required.
      cities,
    });

    expect(mockedAxios.post).toHaveBeenCalledWith('/Save_Exposed_Country', {
      country: {
        id: -1,
        ref: 'Kypros',
        english_name: 'Cyprus',
        abbreviation: 'CY',
        gmt_offset: 3,
        currency: { id: 3, code: 'EUR' },
        phone_prefix: '+357',
        level_two_naming: { code: 'City', description: 'City' },
        cities: CYPRUS.cities,
        marketplaces: [{ id: 7, name: 'G-Cyprus' }],
      },
    });
    expect(saved).toMatchObject({ id: 900, ref: 'Kypros' });
  });

  it('takes the saved country under the name its reference was sent with too', async () => {
    const { country_ref, ...fields } = CYPRUS;
    respond({ '/Save_Exposed_Country': { ...fields, ref: country_ref } });

    await expect(service.saveCountry({ ...fields, ref: country_ref })).resolves.toMatchObject({ id: 57, ref: 'Kypros' });
  });

  /** Answers that say nothing about the ids of what was created. */
  const UNHELPFUL_ANSWERS: [string, unknown][] = [
    ['nothing', null],
    ['only an id', 57],
    ['the country as it was sent', { ...CYPRUS, cities: [{ ...CYPRUS.cities[0], id: -1 }] }],
  ];

  it.each(UNHELPFUL_ANSWERS)('returns no country when it created a city and the answer is %s', async (_name, answer) => {
    respond({ '/Save_Exposed_Country': answer });

    await expect(service.saveCountry({ ...CYPRUS, ref: 'Kypros', cities: [{ ...CYPRUS.cities[0], id: -1 }] })).resolves.toBeNull();
  });

  it.each(UNHELPFUL_ANSWERS)('returns the country as it was sent when it created nothing and the answer is %s', async (_name, answer) => {
    respond({ '/Save_Exposed_Country': answer });

    await expect(service.saveCountry({ ...CYPRUS, ref: 'Kypros', english_name: 'Republic of Cyprus' })).resolves.toMatchObject({ id: 57, english_name: 'Republic of Cyprus' });
  });
});
