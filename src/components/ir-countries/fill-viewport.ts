/**
 * Keeps `--viewport-top` on the element set to where it starts on the page, in pixels, so its
 * stylesheet can size it to the space left below. Returns a function that stops it.
 */
export function trackViewportTop(element: HTMLElement): () => void {
  let observer: IntersectionObserver | undefined;
  let watched = '';

  const update = () => {
    const { top } = element.getBoundingClientRect();
    element.style.setProperty('--viewport-top', `${Math.round(top + window.scrollY)}px`);

    // No event says that something above has pushed the element. So the observed area is cropped to exactly
    // where the element is now: any move takes part of it outside, which is reported.
    const now = element.getBoundingClientRect();
    const rootMargin = `${-Math.floor(now.top)}px 0px ${-Math.floor(window.innerHeight - now.bottom)}px 0px`;
    // Every observer reports once when it starts. Unless something moved, that must not start another.
    if (rootMargin === watched) return;
    watched = rootMargin;
    observer?.disconnect();
    observer = new IntersectionObserver(update, { rootMargin, threshold: 1 });
    observer.observe(element);
  };

  update();
  window.addEventListener('resize', update);
  return () => {
    observer?.disconnect();
    window.removeEventListener('resize', update);
  };
}
