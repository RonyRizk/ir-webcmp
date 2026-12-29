import { getGoogleMapsUrl, isLink, parseCoordinateCell, parseCoordinates } from './coordinate';

const beirut = { latitude: 33.8938, longitude: 35.5018 };

describe('parseCoordinates', () => {
  it.each([
    ['its own links', getGoogleMapsUrl(beirut)],
    [
      'a place, by its pin rather than the middle of the map',
      'https://www.google.com/maps/place/Beirut/@33.88,35.49,13z/data=!3m1!4b1!4m6!3m5!1s0x151f17215880a78f:0x729182bae99836b4!8m2!3d33.8938!4d35.5018!16zL20vMDlqcw?entry=ttu',
    ],
    ['the last pin of several', 'https://www.google.com/maps/place/X/@1,2,13z/data=!4m9!8m2!3d10.5!4d20.5!3m5!8m2!3d33.8938!4d35.5018'],
    ['an encoded pin', 'https://www.google.com/maps/place/X/data=%213m1%218m2%213d33.8938%214d35.5018'],
    ['a dropped pin', `https://www.google.com/maps/place/33%C2%B053'37.7%22N+35%C2%B030'06.5%22E/@33.88,35.49,17z/data=!3m1!4b1!4m4!3m3!8m2!3d33.8938!4d35.5018`],
    ['a map without a place', 'https://www.google.com/maps/@33.8938,35.5018,14z?entry=ttu'],
    ['a street view', 'https://www.google.com/maps/@33.8938,35.5018,3a,75y,90h,90t/data=!3m6!1e1'],
    ['a search', 'https://www.google.com/maps/search/33.8938,+35.5018?entry=tts'],
    ['older links', 'https://maps.google.com/?q=33.8938,35.5018'],
    ['older links with a label', 'http://maps.google.com/maps?q=loc:33.8938,35.5018(Beirut)&z=15'],
    ['a destination', 'https://www.google.com/maps/dir/?api=1&origin=1.5,2.5&destination=33.8938%2C35.5018'],
    ['a country domain, without the protocol', 'www.google.com.lb/maps/@33.8938,35.5018,14z'],
    ['the text Google Maps copies', ' 33.8938, 35.5018\n'],
    ['a pair without a space', '33.8938,35.5018'],
    ['Arabic digits', '٣٣٫٨٩٣٨, ٣٥٫٥٠١٨'],
  ])('reads %s', (_, text) => {
    expect(parseCoordinates(text)).toEqual(beirut);
  });

  it('reads places south and west', () => {
    expect(parseCoordinates('https://www.google.com/maps/place/Rio/@-22.9,-43.1,11z/data=!8m2!3d-22.9068!4d-43.1729')).toEqual({ latitude: -22.9068, longitude: -43.1729 });
  });

  it.each([
    ['a short link', 'https://maps.app.goo.gl/AbCdEf123'],
    ['a place without coordinates', 'https://www.google.com/maps/place/Beirut'],
    ['an address that starts with numbers', 'https://www.google.com/maps?q=12,34+Main+Street'],
    ['directions, which go through several places', 'https://www.google.com/maps/dir/33.1,35.1/33.2,35.2/@33.15,35.15,12z'],
    ['another site', 'https://testing.example/maps/@33.8938,35.5018,14z'],
    ['a malformed link', 'https://www.google.com/maps/%E0%A4%A/@33.8938,35.5018,14z'],
    ['coordinates out of range', 'https://www.google.com/maps/@95.5,35.5018,14z'],
    ['a single number', '33.8938'],
    ['a decimal comma', '33,89'],
    ['nothing', ''],
  ])('refuses %s', (_, text) => {
    expect(parseCoordinates(text)).toBeNull();
  });
});

describe('parseCoordinateCell', () => {
  it('reads one coordinate, or both from a link', () => {
    expect(parseCoordinateCell('longitude', '35,5')).toEqual({ longitude: 35.5 });
    expect(parseCoordinateCell('longitude', getGoogleMapsUrl(beirut))).toEqual(beirut);
    expect(parseCoordinateCell('latitude', '91')).toBeNull();
    expect(parseCoordinateCell('latitude', 'https://maps.app.goo.gl/AbCdEf123')).toBeNull();
  });
});

describe('getGoogleMapsUrl', () => {
  it('is empty while the coordinates are not a place', () => {
    expect(getGoogleMapsUrl({ latitude: 33.8938, longitude: null })).toBe('');
    expect(getGoogleMapsUrl({ latitude: 33.8938, longitude: 181 })).toBe('');
  });
});

describe('isLink', () => {
  it('tells links from coordinates', () => {
    expect(['https://maps.app.goo.gl/A', 'maps.app.goo.gl/A', 'www.google.com/maps', ' https://testing.example'].map(isLink)).toEqual([true, true, true, true]);
    expect(['33.8938', '33.8938, 35.5018', 'north'].map(isLink)).toEqual([false, false, false]);
  });
});
