import { FunctionalComponent, h } from '@stencil/core';
import { t } from '@/services/locale/t';

type ChannelLabelProps = {
  /** Unique DOM id, used to anchor the tooltips to the icon and the offer button. */
  logoId: string;
  name: string;
  icon?: string | null;
  /** The channel's own page for this stay. Without a valid web address there is no offer button. */
  offerUrl?: string | null;
};

/** The API sends this shared placeholder for every channel it has no logo for. */
const GENERIC_ICON = /\/other\.png$/i;

/** Only complete http(s) addresses: anything else would open a broken page, or run as a script. */
function isWebUrl(value?: string | null): boolean {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

/** A channel's logo with its name as a tooltip (or the name itself when it has no logo of its own), followed by a button that opens its offer. */
export const ChannelLabel: FunctionalComponent<ChannelLabelProps> = ({ logoId, name, icon, offerUrl }) => {
  const hasLogo = icon && !GENERIC_ICON.test(icon);
  const hasOffer = isWebUrl(offerUrl);
  const offerId = `${logoId}-offer`;
  const offerLabel = t('Lcz_ViewOffer', { fallback: 'View offer' });
  return [
    hasLogo && <wa-tooltip for={logoId}>{name}</wa-tooltip>,
    hasLogo ? <img id={logoId} class="booked-by-source__logo" src={icon} alt={name} /> : <span>{name}</span>,
    hasOffer && <wa-tooltip for={offerId}>{offerLabel}</wa-tooltip>,
    hasOffer && (
      <ir-custom-button
        id={offerId}
        class="channel-offer-btn"
        iconBtn
        variant="neutral"
        appearance="plain"
        href={offerUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="rate-parity-offer"
      >
        <wa-icon name="arrow-up-right-from-square" label={offerLabel}></wa-icon>
      </ir-custom-button>
    ),
  ];
};
