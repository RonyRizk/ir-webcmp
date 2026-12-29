import { newSpecPage, type SpecPage } from '@stencil/core/testing';

jest.mock('axios', () => require('./fake-axios'));

import { IrInterceptor } from '../ir-interceptor';
import { send } from './fake-axios';

const URL = 'https://gateway.test/Get_Something';
const failure = () => Promise.resolve({ ExceptionMsg: 'No rooms left', ExceptionCode: 'X' });

describe('ir-interceptor', () => {
  let page: SpecPage;
  let toasts: string[];

  beforeEach(async () => {
    page = await newSpecPage({ components: [IrInterceptor], html: '<ir-interceptor></ir-interceptor>' });
    toasts = [];
    page.body.addEventListener('toast', (e: CustomEvent) => toasts.push(e.detail.title));
  });
  afterEach(() => Array.from(page.body.children).forEach(el => el.remove()));

  async function addInterceptor() {
    const el = page.doc.createElement('ir-interceptor');
    page.body.appendChild(el);
    await page.waitForChanges();
    return el;
  }

  it('says once why a request failed, however many are mounted', async () => {
    await addInterceptor();

    await expect(send(URL, failure)).rejects.toThrow('No rooms left');

    expect(toasts).toEqual(['No rooms left']);
  });

  it('leaves failures to the interceptor that remains once it is removed', async () => {
    const first = page.root;
    await addInterceptor();
    first.remove();

    await expect(send(URL, failure)).rejects.toThrow('No rooms left');

    expect(toasts).toEqual(['No rooms left']);
  });

  it('works again after being moved to another place on the page', async () => {
    const interceptor = page.root;
    interceptor.remove();
    page.body.appendChild(interceptor);
    await page.waitForChanges();

    await expect(send(URL, failure)).rejects.toThrow('No rooms left');

    expect(toasts).toEqual(['No rooms left']);
  });

  it('handles nothing once it is removed', async () => {
    page.root.remove();

    await expect(send(URL, failure)).resolves.toMatchObject({ data: { ExceptionMsg: 'No rooms left' } });
  });

  it('still reports a request that was on its way when another interceptor took over', async () => {
    let fail: () => void;
    const request = send(URL, () => new Promise(resolve => (fail = () => resolve({ ExceptionMsg: 'No rooms left', ExceptionCode: 'X' }))));
    await new Promise(resolve => setTimeout(resolve, 0));
    await addInterceptor();
    page.root.remove();
    fail();

    await expect(request).rejects.toThrow('No rooms left');

    expect(toasts).toEqual(['No rooms left']);
  });
});
