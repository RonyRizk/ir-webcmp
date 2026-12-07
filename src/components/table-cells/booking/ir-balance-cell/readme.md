# ir-balance-cell

Table cell that shows a booking's total and, when something is payable, **one** button that asks the host page to open its payment folio pre-filled for that amount. Used by the booking listing (table + mobile card), arrivals, departures and dashboard tables.

## What it renders

The cell has up to three parts, top to bottom (or in a row with `display="inline"`):

1. **Label**: `"{label}:"`, only when `label` is set.
2. **Price line**: `financial.gross_total`, formatted with `currencySymbol`.
   - With `removeBalance` (arrivals/departures), the gross total is never shown. The line shows `0` while `financial.due_amount` is `0`, and is hidden otherwise.
3. **Balance button**: at most one, chosen by the table below. Nothing is rendered when the selected amount is `0`, `null` or `undefined`.

When `financial` is missing, the cell renders empty instead of throwing.

## Which button is shown

| Booking                                                               | Shown when                                                                          | Button text                                      | Emitted `amount` | `payment_type.code`                                            |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------ | ---------------- | -------------------------------------------------------------- |
| Cancelled (`statusCode` `003` / `004`) **and** `isDirect`             | `financial.cancelation_penality_as_if_today` ≠ 0 **and** `financial.due_amount` ≠ 0 | `Charge {penalty}` / `Refund {abs(penalty)}`     | `abs(penalty)`   | `001` (charge), or `010` (refund) when the penalty is negative |
| Anything else (including cancelled bookings that did not come direct) | `guestFinancial.due_amount` ≠ 0                                                     | `{guest due}` (keeps its sign, e.g. `- $ 50.00`) | `abs(guest due)` | `001`                                                          |

Notes:

- The guest balance button always emits a **charge** (`001`), even when the guest due is negative (guest overpaid). This is intentional for now.
- `financial.due_amount` (booking side) and `guestFinancial.due_amount` (guest side) are different numbers. The price line under `removeBalance` follows the booking side, the non-cancelled button follows the guest side, so a cell can show neither.

## `payBookingBalance` event

Clicking the button emits `payBookingBalance` (bubbles, composed) with:

```ts
{
  booking_nbr: bookingNumber,
  payment: {
    amount,                                   // always positive
    currency: calendar_data.property.currency,
    date: paymentDate ?? today,               // YYYY-MM-DD
    designation: null,
    payment_method: null,
    payment_type: { code: '001' | '010', description: null, operation: 'CR' },
    id: -1,
    reference: '',
  },
}
```

The owning page (`ir-booking-listing`, `ir-arrivals`, `ir-departures`, `ir-dashboard`) listens for it, resolves the payment type's description and operation from its payment entries, and opens the payment folio.

## Tests

`test/ir-balance-cell.spec.tsx` covers the rendered output for each row of the table above, the emitted payload, and the missing-data case. Run it with:

```bash
npx stencil test --spec -- src/components/table-cells/booking/ir-balance-cell/test/ir-balance-cell.spec.tsx
```

<!-- Auto Generated Below -->


## Overview

Table cell showing a booking's total and, when something is payable, a one-click button
that asks the host page to open the payment folio pre-filled for that amount.

See `readme.md` for the full decision table.

## Properties

| Property                      | Attribute         | Description                                                                                                                              | Type                  | Default     |
| ----------------------------- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | --------------------- | ----------- |
| `bookingNumber` _(required)_  | `booking-number`  | Booking number echoed back in `payBookingBalance`.                                                                                       | `string`              | `undefined` |
| `currencySymbol` _(required)_ | `currency-symbol` | Currency symbol used to format every amount.                                                                                             | `string`              | `undefined` |
| `display`                     | `display`         | `block` stacks label, price and button; `inline` lays them out in one row.                                                               | `"block" \| "inline"` | `'block'`   |
| `financial` _(required)_      | --                | Booking financials: drive the price line and, for cancelled direct bookings, the penalty button.                                         | `IFinancial`          | `undefined` |
| `guestFinancial` _(required)_ | --                | Guest-side financials: `due_amount` drives the balance button for every other booking.                                                   | `IFinancial`          | `undefined` |
| `isDirect` _(required)_       | `is-direct`       | Whether the booking was made direct (not through a channel). Only direct cancellations charge a penalty here.                            | `boolean`             | `undefined` |
| `label`                       | `label`           | Optional caption rendered before the value as `"{label}:"` (used by the mobile card).                                                    | `string`              | `undefined` |
| `paymentDate`                 | `payment-date`    | Date (`YYYY-MM-DD`) the payment is recorded on, e.g. the dashboard's selected day. Defaults to today.                                    | `string`              | `undefined` |
| `removeBalance`               | `remove-balance`  | Hide the gross total (arrivals/departures). The price line then shows `0` while `financial.due_amount` is zero, and is hidden otherwise. | `boolean`             | `undefined` |
| `statusCode` _(required)_     | `status-code`     | Booking status code; `003`/`004` mean cancelled.                                                                                         | `string`              | `undefined` |


## Events

| Event               | Description                                                                                                                                                                                                                                                                          | Type                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| `payBookingBalance` | Emitted when the balance button is clicked. Bubbles and crosses shadow roots so the owning page (dashboard, arrivals, departures, booking listing) can open its payment folio. `payment.amount` is always positive; `payment.payment_type.code` is `001` (charge) or `010` (refund). | `CustomEvent<{ booking_nbr: string; payment: Payment; }>` |


## Dependencies

### Used by

 - [ir-arrivals-table](../../../ir-arrivals/ir-arrivals-table)
 - [ir-booking-listing-mobile-card](../../../ir-booking-listing/ir-booking-listing-mobile-card)
 - [ir-booking-listing-table](../../../ir-booking-listing/ir-booking-listing-table)
 - [ir-dashboard-bookings-table](../../../ir-dashboard/ir-dashboard-bookings-table)
 - [ir-departures-table](../../../ir-departures/ir-departures-table)

### Depends on

- [ir-custom-button](../../../ui/ir-custom-button)

### Graph
```mermaid
graph TD;
  ir-balance-cell --> ir-custom-button
  ir-arrivals-table --> ir-balance-cell
  ir-booking-listing-mobile-card --> ir-balance-cell
  ir-booking-listing-table --> ir-balance-cell
  ir-dashboard-bookings-table --> ir-balance-cell
  ir-departures-table --> ir-balance-cell
  style ir-balance-cell fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
