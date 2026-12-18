import { FunctionalComponent, h } from '@stencil/core';

type ChannelLabelProps = {
  /** Unique DOM id, used to anchor the tooltip to the icon. */
  logoId: string;
  name: string;
  icon?: string | null;
};

/** The API sends this shared placeholder for every channel it has no logo for. */
const GENERIC_ICON = /\/other\.png$/i;

/** A channel's logo with its name as a tooltip, or the name itself when it has no logo of its own. */
export const ChannelLabel: FunctionalComponent<ChannelLabelProps> = ({ logoId, name, icon }) => {
  const hasLogo = icon && !GENERIC_ICON.test(icon);
  return [hasLogo && <wa-tooltip for={logoId}>{name}</wa-tooltip>, hasLogo ? <img id={logoId} class="booked-by-source__logo" src={icon} alt={name} /> : <span>{name}</span>];
};
