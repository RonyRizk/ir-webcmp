/**
 * A browser-like cookie jar on `document.cookie`, with its own clock. mock-doc keeps the cookie as a plain string, so
 * it can neither hold several cookies nor expire one.
 *
 * The jar lives on the document prototype: each `newSpecPage` builds a new document, and the jar must outlive a page
 * the way a browser's cookies outlive a reload. Documents created before the install keep their own `cookie` field.
 */
export function installCookieJar(now: Date) {
  const jar = new Map<string, { value: string; expires: number | null }>();
  const clock = { now: now.getTime() };
  const documentPrototype = Object.getPrototypeOf(document);
  Object.defineProperty(documentPrototype, 'cookie', {
    configurable: true,
    get: () =>
      [...jar.entries()]
        .filter(([, cookie]) => cookie.expires === null || cookie.expires > clock.now)
        .map(([name, cookie]) => `${name}=${cookie.value}`)
        .join('; '),
    set: (raw: string) => {
      const [pair, ...attributes] = raw.split(';').map(part => part.trim());
      const [name, value] = pair.split('=');
      const expires = attributes.find(attribute => attribute.toLowerCase().startsWith('expires='));
      jar.set(name, { value, expires: expires ? Date.parse(expires.slice('expires='.length)) : null });
    },
  });
  // The current document already has an own `cookie` field that would hide the jar.
  delete (document as any).cookie;
  return {
    setNow: (date: Date) => (clock.now = date.getTime()),
    restore: () => {
      delete documentPrototype.cookie;
      (document as any).cookie = '';
    },
  };
}
