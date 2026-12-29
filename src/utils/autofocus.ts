type FocusableField = HTMLElement & { disabled?: boolean; focusInput?: () => Promise<void> };

/**
 * Finds the first visible field marked `autofocus`, looking inside nested components too.
 * Reads the property, not the attribute: `ir-input` and friends keep `autofocus` as a property only.
 * Stops at the first match and stays out of `wa-*` internals, where `autofocus` is set on the element itself.
 */
function findAutofocusField(root: Element | ShadowRoot): FocusableField | null {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
  while (walker.nextNode()) {
    const el = walker.currentNode as FocusableField;
    if (el.autofocus && !el.disabled && el.checkVisibility()) {
      return el;
    }
    if (el.shadowRoot && !el.localName.startsWith('wa-')) {
      const nested = findAutofocusField(el.shadowRoot);
      if (nested) {
        return nested;
      }
    }
  }
  return null;
}

/**
 * Focuses the `autofocus` field of a dialog or drawer that has just opened. `wa-dialog` and `wa-drawer` do this for
 * their own children, but through our wrappers they only see `<slot>` elements and focus the dialog box instead.
 *
 * Call it once, when the opening animation is over. It does nothing if the focus has already moved to a field.
 *
 * @param host the wrapper that holds the slotted content
 * @param overlay the `wa-dialog` or `wa-drawer` it renders
 */
export function focusAutofocusField(host: HTMLElement, overlay?: HTMLElement): void {
  if (overlay?.shadowRoot?.activeElement?.localName !== 'dialog') {
    return;
  }
  const field = findAutofocusField(host);
  if (field?.focusInput) {
    field.focusInput();
  } else {
    field?.focus();
  }
}
