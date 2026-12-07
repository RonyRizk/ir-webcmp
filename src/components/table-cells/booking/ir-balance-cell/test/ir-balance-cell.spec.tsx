import { h } from '@stencil/core';
import { newSpecPage } from '@stencil/core/testing';
import type { Booking } from '@/models/booking.dto';
import calendar_data from '@/stores/calendar-data';
import { IrBalanceCell } from '../ir-balance-cell';

type Financial = Booking['financial'];

const financial = (overrides: Partial<Financial> = {}) => ({ gross_total: 1200, due_amount: 0, cancelation_penality_as_if_today: 0, ...overrides }) as Financial;

type CellProps = {
  financial?: Financial;
  guestFinancial?: Financial;
  statusCode?: string;
  isDirect?: boolean;
  removeBalance?: boolean;
  paymentDate?: string;
  label?: string;
};

const renderCell = ({ financial, guestFinancial, ...rest }: CellProps) =>
  newSpecPage({
    components: [IrBalanceCell],
    template: () => (
      <ir-balance-cell bookingNumber="1001" currencySymbol="$" statusCode="001" isDirect={true} financial={financial} guestFinancial={guestFinancial} {...rest}></ir-balance-cell>
    ),
  });

const text = (el: Element | null) => el?.textContent.replace(/\s+/g, ' ').trim() ?? null;
const priceLine = (page: Awaited<ReturnType<typeof renderCell>>) => text(page.root.querySelector('.ir-price'));
const buttons = (page: Awaited<ReturnType<typeof renderCell>>) => Array.from(page.root.querySelectorAll('ir-custom-button')).map(text);

describe('ir-balance-cell', () => {
  describe('rendered cell output', () => {
    it('shows the gross total and a button for the amount the guest still owes', async () => {
      const page = await renderCell({ financial: financial({ due_amount: 300 }), guestFinancial: financial({ due_amount: 300 }) });

      expect(priceLine(page)).toBe('$ 1,200.00');
      expect(buttons(page)).toEqual(['$ 300.00']);
    });

    it('shows no button when the guest owes nothing, even if the booking itself has a due amount', async () => {
      const page = await renderCell({ financial: financial({ due_amount: 500 }), guestFinancial: financial({ due_amount: 0 }) });

      expect(priceLine(page)).toBe('$ 1,200.00');
      expect(buttons(page)).toEqual([]);
    });

    it('shows a negative guest balance with its sign', async () => {
      const page = await renderCell({ financial: financial(), guestFinancial: financial({ due_amount: -50 }) });

      expect(buttons(page)).toEqual(['- $ 50.00']);
    });

    it.each(['003', '004'])('offers to charge the cancellation penalty on a cancelled (%s) direct booking', async statusCode => {
      const page = await renderCell({
        statusCode,
        financial: financial({ due_amount: 80, cancelation_penality_as_if_today: 80 }),
        guestFinancial: financial({ due_amount: 300 }),
      });

      expect(buttons(page)).toEqual(['Charge $ 80.00']);
    });

    it('offers to refund a negative cancellation penalty on a cancelled direct booking', async () => {
      const page = await renderCell({ statusCode: '003', financial: financial({ due_amount: -40, cancelation_penality_as_if_today: -40 }) });

      expect(buttons(page)).toEqual(['Refund $ 40.00']);
    });

    it('shows no penalty button on a cancelled direct booking once nothing is due', async () => {
      const page = await renderCell({
        statusCode: '003',
        financial: financial({ due_amount: 0, cancelation_penality_as_if_today: 80 }),
        guestFinancial: financial({ due_amount: 300 }),
      });

      expect(buttons(page)).toEqual([]);
    });

    it('falls back to the guest balance on a cancelled booking that did not come direct', async () => {
      const page = await renderCell({
        statusCode: '003',
        isDirect: false,
        financial: financial({ due_amount: 80, cancelation_penality_as_if_today: 80 }),
        guestFinancial: financial({ due_amount: 300 }),
      });

      expect(buttons(page)).toEqual(['$ 300.00']);
    });

    it('with removeBalance, shows a zero balance instead of the gross total when nothing is due', async () => {
      const page = await renderCell({ removeBalance: true, financial: financial({ due_amount: 0 }), guestFinancial: financial({ due_amount: 0 }) });

      expect(priceLine(page)).toBe('$ 0.00');
      expect(buttons(page)).toEqual([]);
    });

    it('with removeBalance, hides the price line while the booking has a due amount', async () => {
      const page = await renderCell({ removeBalance: true, financial: financial({ due_amount: 300 }), guestFinancial: financial({ due_amount: 300 }) });

      expect(priceLine(page)).toBeNull();
      expect(buttons(page)).toEqual(['$ 300.00']);
    });

    it('prefixes the cell with its label', async () => {
      const page = await renderCell({ label: 'Amount', financial: financial() });

      expect(text(page.root.querySelector('.cell-label'))).toBe('Amount:');
    });
  });

  describe('payBookingBalance payload', () => {
    beforeEach(() => {
      calendar_data.property = { ...calendar_data.property, currency: { id: 1, code: 'USD', symbol: '$' } } as typeof calendar_data.property;
    });

    const clickAndCapture = async (page: Awaited<ReturnType<typeof renderCell>>) => {
      const emitted = jest.fn();
      page.doc.addEventListener('payBookingBalance', (e: CustomEvent) => emitted(e.detail));
      page.root.querySelector('ir-custom-button').dispatchEvent(new CustomEvent('clickHandler'));
      await page.waitForChanges();
      return emitted;
    };

    it('emits one payment for what the guest owes, recorded on the given payment date', async () => {
      const page = await renderCell({ paymentDate: '2026-10-16', financial: financial({ due_amount: 300 }), guestFinancial: financial({ due_amount: 300 }) });

      const emitted = await clickAndCapture(page);

      expect(emitted).toHaveBeenCalledTimes(1);
      expect(emitted).toHaveBeenCalledWith({
        booking_nbr: '1001',
        payment: {
          amount: 300,
          currency: { id: 1, code: 'USD', symbol: '$' },
          date: '2026-10-16',
          designation: null,
          payment_method: null,
          payment_type: { code: '001', description: null, operation: 'CR' },
          id: -1,
          reference: '',
        },
      });
    });

    it('emits an overpaid guest balance as a positive charge amount', async () => {
      const page = await renderCell({ paymentDate: '2026-10-16', financial: financial(), guestFinancial: financial({ due_amount: -50 }) });

      const [[detail]] = (await clickAndCapture(page)).mock.calls;

      expect(detail.payment.amount).toBe(50);
      expect(detail.payment.payment_type).toEqual({ code: '001', description: null, operation: 'CR' });
    });

    it('emits the cancellation penalty as a charge (001)', async () => {
      const page = await renderCell({ statusCode: '003', paymentDate: '2026-10-16', financial: financial({ due_amount: 80, cancelation_penality_as_if_today: 80 }) });

      const [[detail]] = (await clickAndCapture(page)).mock.calls;

      expect(detail.payment.amount).toBe(80);
      expect(detail.payment.payment_type).toEqual({ code: '001', description: null, operation: 'CR' });
    });

    it('emits a negative cancellation penalty as a positive refund (010)', async () => {
      const page = await renderCell({ statusCode: '004', paymentDate: '2026-10-16', financial: financial({ due_amount: -40, cancelation_penality_as_if_today: -40 }) });

      const [[detail]] = (await clickAndCapture(page)).mock.calls;

      expect(detail.payment.amount).toBe(40);
      expect(detail.payment.payment_type).toEqual({ code: '010', description: null, operation: 'CR' });
    });

    it('records the payment on today when no payment date is given', async () => {
      const page = await renderCell({ financial: financial({ due_amount: 300 }), guestFinancial: financial({ due_amount: 300 }) });
      const now = jest.spyOn(Date, 'now').mockReturnValue(new Date(2026, 2, 5, 12).getTime());
      try {
        const [[detail]] = (await clickAndCapture(page)).mock.calls;

        expect(detail.payment.date).toBe('2026-03-05');
      } finally {
        now.mockRestore();
      }
    });
  });

  describe('missing financial data', () => {
    it('renders an empty cell instead of throwing when no financial data is passed', async () => {
      const page = await renderCell({});

      expect(page.root.querySelector('.ir-price')).toBeNull();
      expect(page.root.querySelector('ir-custom-button')).toBeNull();
    });
  });
});
