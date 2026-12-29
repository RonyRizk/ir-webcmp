import { h } from '@stencil/core';
import { newSpecPage } from '@stencil/core/testing';
import { IrDialog } from '../ir-dialog';

/** mock-doc has no MutationObserver; the live slot tracking is covered in `tests/dialog.spec.ts`. */
class MutationObserverStub {
  observe() {}
  disconnect() {}
}

describe('ir-dialog', () => {
  beforeAll(() => {
    (globalThis as any).MutationObserver = MutationObserverStub;
  });
  afterAll(() => {
    delete (globalThis as any).MutationObserver;
  });

  const render = (html: string) => newSpecPage({ components: [IrDialog], html });
  const slotNames = (root: HTMLElement) => Array.from(root.shadowRoot.querySelectorAll('slot')).map(slot => slot.getAttribute('name'));

  it('forwards only the slots that have content', async () => {
    const { root } = await render('<ir-dialog label="Guest"><p>Body</p><div slot="footer">Save</div></ir-dialog>');
    expect(slotNames(root)).toEqual([null, 'footer']);
  });

  it('passes open on to wa-dialog, on load and on change', async () => {
    const { root, waitForChanges } = await newSpecPage({ components: [IrDialog], template: () => <ir-dialog open></ir-dialog> });
    const inner = root.shadowRoot.querySelector('wa-dialog') as HTMLElement & { open: boolean };
    expect(inner.open).toBe(true);
    root.open = false;
    await waitForChanges();
    expect(inner.open).toBe(false);
  });
});
