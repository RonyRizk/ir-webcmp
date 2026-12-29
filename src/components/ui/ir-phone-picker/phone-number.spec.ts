import type { ICountry } from '@/models/IBooking';
import { createDialIndex, parsePhoneNumber } from './phone-number';

const country = (code: string, name: string, phone_prefix: string): ICountry => ({
  id: code.charCodeAt(0) * 100 + code.charCodeAt(1),
  code,
  name,
  phone_prefix,
  flag: '',
  cities: [],
});

const LB = country('LB', 'Lebanon', '+961');
const FR = country('FR', 'France', '+33');
const BS = country('BS', 'Bahamas', '+1');
const CA = country('CA', 'Canada', '+1');
const US = country('US', 'United States', '+1');
const JE = country('JE', 'Jersey', '+44');
const GB = country('GB', 'United Kingdom', '+44');
const KZ = country('KZ', 'Kazakhstan', '+7');
const RU = country('RU', 'Russia', '+7');
const SHARED = [BS, CA, US, JE, GB, KZ, RU];

describe('phone number parser', () => {
  it('finds the country of a full international number', () => {
    const phone = parsePhoneNumber('+961 3 123 456', createDialIndex([FR, LB]));

    expect(phone.country).toBe(LB);
    expect(phone.nationalNumber).toBe('3123456');
    expect(phone.value).toBe('+9613123456');
  });

  it('reads a number without a dial code in the current country', () => {
    const phone = parsePhoneNumber('3 123 456', createDialIndex([FR, LB]), LB);

    expect(phone.country).toBe(LB);
    expect(phone.nationalNumber).toBe('3123456');
    expect(phone.value).toBe('+9613123456');
  });

  it('does not mistake a national number for a dial code', () => {
    const phone = parsePhoneNumber('33 12 34 56', createDialIndex([FR, LB]), LB);

    expect(phone.country).toBe(LB);
    expect(phone.value).toBe('+96133123456');
  });

  it('reads 00 as the start of an international number', () => {
    const phone = parsePhoneNumber('0033 1 23 45 67 89', createDialIndex([FR, LB]), LB);

    expect(phone.country).toBe(FR);
    expect(phone.value).toBe('+33123456789');
  });

  it('reads numbers typed on an Arabic keyboard', () => {
    const phone = parsePhoneNumber('+٩٦١ ٣ ١٢٣ ٤٥٦', createDialIndex([FR, LB]));

    expect(phone.country).toBe(LB);
    expect(phone.value).toBe('+9613123456');
  });

  describe('dial codes shared by several countries', () => {
    const index = createDialIndex(SHARED);

    it.each([
      ['+1 416 555 0123', CA],
      ['+1 242 322 1234', BS],
      ['+1 212 555 0123', US],
      ['+44 1534 712345', JE],
      ['+44 20 7946 0123', GB],
      ['+7 727 250 1234', KZ],
      ['+7 495 123 4567', RU],
    ])('%s belongs to its own country', (text, expected) => {
      expect(parsePhoneNumber(text, index).country?.code).toBe(expected.code);
    });

    it('keeps the current country until the area code settles it', () => {
      expect(parsePhoneNumber('+1', index, CA).country).toBe(CA);
      expect(parsePhoneNumber('+1 2', index, CA).country).toBe(CA);
      expect(parsePhoneNumber('+1 212', index, CA).country).toBe(US);
    });

    it('keeps the current country for toll-free numbers, which have no country of their own', () => {
      expect(parsePhoneNumber('+1 800 555 0123', index, CA).country).toBe(CA);
      expect(parsePhoneNumber('+1 800 555 0123', index).country).toBe(US);
    });
  });

  it('prefers the longest dial code when the list includes the area code', () => {
    const bahamas = country('BS', 'Bahamas', '+1-242');
    const phone = parsePhoneNumber('+1 242 322 1234', createDialIndex([US, bahamas]));

    expect(phone.country).toBe(bahamas);
    expect(phone.nationalNumber).toBe('3221234');
    expect(phone.value).toBe('+12423221234');
  });

  it('ignores countries without a dial code', () => {
    const none = country('AQ', 'Antarctica', null as unknown as string);

    expect(parsePhoneNumber('+961 3 123 456', createDialIndex([none, LB])).country).toBe(LB);
  });

  it('has no country while the dial code is unfinished or unknown', () => {
    const index = createDialIndex([FR, LB]);

    expect(parsePhoneNumber('+96', index, FR).country).toBeUndefined();
    expect(parsePhoneNumber('+999 123 456', index, FR).country).toBeUndefined();
    expect(parsePhoneNumber('+999 123 456', index, FR).value).toBe('+999123456');
  });

  it('reads numbers pasted with invisible direction marks or a tel: link', () => {
    const index = createDialIndex([FR, LB]);

    expect(parsePhoneNumber('\u202A+961 3 123 456\u202C', index, FR).country).toBe(LB);
    expect(parsePhoneNumber('tel:+9613123456', index, FR).country).toBe(LB);
  });

  it('is empty when nothing was typed', () => {
    expect(parsePhoneNumber('', createDialIndex([LB]), LB)).toMatchObject({ country: LB, nationalNumber: '', value: '' });
  });

  it('drops the leading zero that is only dialled inside the country', () => {
    const index = createDialIndex([FR, LB, GB]);

    expect(parsePhoneNumber('03 123 456', index, LB).value).toBe('+9613123456');
    expect(parsePhoneNumber('+44 (0)20 7946 0123', index).value).toBe('+442079460123');
  });

  it('keeps the leading zero where it is part of the number', () => {
    const italy = country('IT', 'Italy', '+39');

    expect(parsePhoneNumber('06 1234 5678', createDialIndex([italy]), italy).value).toBe('+390612345678');
    expect(parsePhoneNumber('+39 06 1234 5678', createDialIndex([italy])).value).toBe('+390612345678');
  });

  it('says whether the number could be dialled', () => {
    const index = createDialIndex([LB]);
    const possible = (text: string) => parsePhoneNumber(text, index, LB).isPossible;

    expect(possible('+961 3 123 456')).toBe(true);
    expect(possible('')).toBe(false);
    expect(possible('+961 3')).toBe(false);
    expect(possible('+961 1234 5678 9012')).toBe(true);
    expect(possible('+961 1234 5678 9012 3')).toBe(false);
    expect(possible('+999 123 456')).toBe(false);
  });
});
