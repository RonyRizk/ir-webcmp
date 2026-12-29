import { h } from '@stencil/core';
import { newSpecPage } from '@stencil/core/testing';
import { IrDrawer } from '../ir-drawer';

/** mock-doc has no MutationObserver; the live slot tracking is covered in `tests/drawer.spec.ts`. */
class MutationObserverStub {
  observe() {}
  disconnect() {}
}

describe('ir-drawer', () => {
  beforeAll(() => {
    (globalThis as any).MutationObserver = MutationObserverStub;
  });
  afterAll(() => {
    delete (globalThis as any).MutationObserver;
  });

  const render = (html: string) => newSpecPage({ components: [IrDrawer], html });
  const slotNames = (root: HTMLElement) => Array.from(root.shadowRoot.querySelectorAll('slot')).map(slot => slot.getAttribute('name'));

  it('forwards only the slots that have content', async () => {
    const { root } = await render('<ir-drawer label="Guest"><p>Body</p><div slot="footer">Save</div></ir-drawer>');
    expect(slotNames(root)).toEqual([null, 'footer']);
  });

  it('passes open on to wa-drawer, on load and on change', async () => {
    const { root, waitForChanges } = await newSpecPage({ components: [IrDrawer], template: () => <ir-drawer open></ir-drawer> });
    const inner = root.shadowRoot.querySelector('wa-drawer') as HTMLElement & { open: boolean };
    expect(inner.open).toBe(true);
    root.open = false;
    await waitForChanges();
    expect(inner.open).toBe(false);
  });
});
