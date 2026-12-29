import { FunctionalComponent, h } from '@stencil/core';

/** How many items a section holds. Nothing while it is empty. Styled by `editor.css`. */
export const CountBadge: FunctionalComponent<{ count: number }> = ({ count }) =>
  count > 0 && (
    <wa-badge class="editor__count" variant="neutral" appearance="filled" pill>
      {count}
    </wa-badge>
  );
