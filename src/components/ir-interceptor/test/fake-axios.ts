/**
 * A stand-in for the axios module, which this jest setup can't parse (ESM). It keeps what `ir-interceptor` relies on:
 * handlers can be ejected, and a request runs the handlers that were registered when it was sent.
 */
type Handlers = [ok?: (value: any) => any, fail?: (error: any) => any];

class InterceptorManager {
  private handlers: (Handlers | null)[] = [];

  use(...handlers: Handlers): number {
    return this.handlers.push(handlers) - 1;
  }

  eject(id: number) {
    this.handlers[id] = null;
  }

  snapshot(): Handlers[] {
    return this.handlers.filter(handlers => handlers !== null);
  }
}

const interceptors = { request: new InterceptorManager(), response: new InterceptorManager() };

/** Sends a request that the server answers with `reply`: a body, or a rejection for a request that fails. */
export function send(url: string, reply: () => Promise<unknown>): Promise<any> {
  const config = { url, method: 'post', headers: {} };
  let result: Promise<any> = Promise.resolve(config);
  for (const [ok, fail] of interceptors.request.snapshot().reverse()) {
    result = result.then(ok, fail);
  }
  result = result.then(sent => reply().then(data => ({ data, config: sent, status: 200 })));
  for (const [ok, fail] of interceptors.response.snapshot()) {
    result = result.then(ok, fail);
  }
  return result;
}

export default { defaults: { headers: { common: {} } }, interceptors };
