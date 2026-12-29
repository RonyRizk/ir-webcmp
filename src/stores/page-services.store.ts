import { createStore } from '@stencil/store';

/**
 * Which toasts and interceptors are mounted on the page. Most sit in a shadow root (`ir-page`'s), where a document query
 * can't find them, so `ir-toast` and `ir-interceptor` report here when they connect and disconnect.
 *
 * A component that may be alone on a page or next to others (`ir-rate-parity-banner`) brings stand-ins only while
 * nothing else provides them:
 *
 * - `connectStandIn(el)` / `disconnectStandIn(el)` as it connects and disconnects;
 * - `needsStandIn('toast', el)` in `render`, which re-renders it when the answer changes;
 * - `ref={markStandIn}` on the ones it renders, so they don't count as somebody else's.
 */
type PageService = 'toast' | 'interceptor';

const { state } = createStore<Record<PageService | 'hosts', HTMLElement[]>>({ toast: [], interceptor: [], hosts: [] });
const standIns = new WeakSet<HTMLElement>();

function add(list: keyof typeof state, el: HTMLElement) {
  if (!state[list].includes(el)) {
    state[list] = [...state[list], el];
  }
}

function remove(list: keyof typeof state, el: HTMLElement) {
  if (state[list].includes(el)) {
    state[list] = state[list].filter(other => other !== el);
  }
}

export const connectPageService = (service: PageService, el: HTMLElement) => add(service, el);
export const disconnectPageService = (service: PageService, el: HTMLElement) => remove(service, el);

export const connectStandIn = (host: HTMLElement) => add('hosts', host);
export const disconnectStandIn = (host: HTMLElement) => remove('hosts', host);

export function markStandIn(el?: HTMLElement | null) {
  if (el) {
    standIns.add(el);
  }
}

/** Whether `host` must bring its own: nobody else provides the service, and no other host stands in already. */
export function needsStandIn(service: PageService, host: HTMLElement): boolean {
  return state.hosts[0] === host && state[service].every(el => standIns.has(el));
}
