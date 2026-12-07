import { Payment } from '@/components/ir-booking-details/types';
import { Booking } from '@/models/booking.dto';
import calendar_data from '@/stores/calendar-data';
import { formatAmount } from '@/utils/utils';
import { Component, Event, EventEmitter, Host, Prop, h } from '@stencil/core';
import moment from 'moment';
import { t } from '@/services/locale/t';
import { PayTypes } from '@/types/enums';

/** Booking status codes for cancelled bookings, whose actionable balance is the cancellation penalty. */
const CANCELLED_STATUS_CODES = ['003', '004'];

/** The single payment the cell's button offers, or nothing when no amount is actionable. */
type BalanceAction = {
  /** Positive amount sent to the folio. */
  amount: number;
  paymentTypeCode: typeof PayTypes.Payment | typeof PayTypes.Refund;
  /** Optional verb shown before the amount ("Charge" / "Refund"). */
  label?: string;
  /** Amount as printed on the button (may keep its sign). */
  displayAmount: number;
};

/**
 * Table cell showing a booking's total and, when something is payable, a one-click button
 * that asks the host page to open the payment folio pre-filled for that amount.
 *
 * See `readme.md` for the full decision table.
 */
@Component({
  tag: 'ir-balance-cell',
  styleUrl: 'ir-balance-cell.css',
  scoped: true,
})
export class IrBalanceCell {
  /** Optional caption rendered before the value as `"{label}:"` (used by the mobile card). */
  @Prop() label: string;
  /** `block` stacks label, price and button; `inline` lays them out in one row. */
  @Prop({ reflect: true }) display: 'inline' | 'block' = 'block';
  /** Booking financials: drive the price line and, for cancelled direct bookings, the penalty button. */
  @Prop() financial!: Booking['financial'];
  /** Guest-side financials: `due_amount` drives the balance button for every other booking. */
  @Prop() guestFinancial!: Booking['guest_financial'];
  /** Booking status code; `003`/`004` mean cancelled. */
  @Prop() statusCode!: string;
  /** Whether the booking was made direct (not through a channel). Only direct cancellations charge a penalty here. */
  @Prop() isDirect!: boolean;
  /** Booking number echoed back in `payBookingBalance`. */
  @Prop() bookingNumber!: string;
  /** Currency symbol used to format every amount. */
  @Prop() currencySymbol!: string;
  /**
   * Hide the gross total (arrivals/departures). The price line then shows `0` while
   * `financial.due_amount` is zero, and is hidden otherwise.
   */
  @Prop() removeBalance: boolean;
  /** Date (`YYYY-MM-DD`) the payment is recorded on, e.g. the dashboard's selected day. Defaults to today. */
  @Prop() paymentDate: string;

  /**
   * Emitted when the balance button is clicked. Bubbles and crosses shadow roots so the
   * owning page (dashboard, arrivals, departures, booking listing) can open its payment folio.
   * `payment.amount` is always positive; `payment.payment_type.code` is `001` (charge) or `010` (refund).
   */
  @Event({ composed: true, bubbles: true }) payBookingBalance: EventEmitter<{ booking_nbr: string; payment: Payment }>;

  /** A balance amount is actionable only when it is a non-zero, non-null number. */
  private hasAmount(value: number | null | undefined): boolean {
    return value !== null && value !== undefined && value !== 0;
  }

  private get recordDate(): string {
    return this.paymentDate || moment().format('YYYY-MM-DD');
  }

  private get isCancelledDirect(): boolean {
    return CANCELLED_STATUS_CODES.includes(this.statusCode) && this.isDirect;
  }

  /** Decides which payment, if any, the button offers. */
  private get balanceAction(): BalanceAction | null {
    if (this.isCancelledDirect) {
      const penalty = this.financial.cancelation_penality_as_if_today;
      if (!this.hasAmount(penalty) || !this.hasAmount(this.financial.due_amount)) {
        return null;
      }
      const isRefund = penalty < 0;
      return {
        amount: Math.abs(penalty),
        displayAmount: Math.abs(penalty),
        paymentTypeCode: isRefund ? PayTypes.Refund : PayTypes.Payment,
        label: isRefund ? t('Lcz_Refund', { fallback: 'Refund' }) : t('Lcz_Charge', { fallback: 'Charge' }),
      };
    }
    const guestDue = this.guestFinancial?.due_amount;
    if (!this.hasAmount(guestDue)) {
      return null;
    }
    return { amount: Math.abs(guestDue), displayAmount: guestDue, paymentTypeCode: PayTypes.Payment };
  }

  private emitPayment(action: BalanceAction) {
    this.payBookingBalance.emit({
      booking_nbr: this.bookingNumber,
      payment: {
        amount: action.amount,
        currency: calendar_data.property.currency,
        date: this.recordDate,
        designation: null,
        payment_method: null,
        payment_type: { code: action.paymentTypeCode, description: null, operation: 'CR' },
        id: -1,
        reference: '',
      },
    });
  }

  private renderPriceLine() {
    if (this.removeBalance && this.financial.due_amount !== 0) {
      return null;
    }
    return (
      <p class="ir-price" style={{ fontWeight: '400' }}>
        {formatAmount(this.currencySymbol, this.removeBalance ? 0 : this.financial.gross_total)}
      </p>
    );
  }

  private renderBalanceButton() {
    const action = this.balanceAction;
    if (!action) {
      return null;
    }
    return (
      <ir-custom-button
        onClickHandler={() => this.emitPayment(action)}
        style={{ '--ir-c-btn-height': 'fit-content', '--ir-c-btn-padding': '0.25rem', '--ir-c-btn-font-size': '0.725rem' }}
        size="s"
        variant="danger"
        appearance="outlined"
      >
        {action.label && <span>{action.label} </span>}
        <span class="amount">{formatAmount(this.currencySymbol, action.displayAmount)}</span>
      </ir-custom-button>
    );
  }

  render() {
    if (!this.financial) {
      return <Host></Host>;
    }
    return (
      <Host>
        {this.label && <p class="cell-label">{this.label}:</p>}
        {this.renderPriceLine()}
        <div class="balance_button-container">{this.renderBalanceButton()}</div>
      </Host>
    );
  }
}
