# ir-dashboard

<!-- Auto Generated Below -->


## Overview

PMS landing dashboard: the day's stats in the left rail, topped by a day picker (today and the days after it), and a
wa-tab-group, styled as summary cards, that switches between arrivals, departures, in-house, new bookings and
cancellations. Properties without front desk (`is_frontdesk_enabled` false) get no in-house tab,
arrivals / departures without check-in / check-out, and a reduced stats rail.

Loads in order of importance, each part showing a skeleton until its data lands:
1. property, locale tables, bookings criteria, countries / payment entries and arrivals;
2. the visible tab plus the day's stats (Get_Monthly_Stats, Get_Exposed_Calendar with the front desk only, and
   pending bookings when the property's criteria list the pending status);
3. every remaining tab, in the background, so each card's count fills in.

A property the latest Google Hotels rate parity run lists (an OTA undercuts its direct rate) gets a danger banner on
top that opens ir-rate-parity-drawer. Its X asks whether to hide it until the page reloads or, through a cookie, until
the next Thursday run (see rate-parity-dismissal.ts).

When at least one room type can't be booked for 14 nights in a row within the next 2 months, the same danger banner
(always above the rate parity one) links to the Availability Alert report. It can't be hidden.

Realtime notifications are batched every 3s: UPDATE_CALENDAR_AVAILABILITY reloads the whole day, ROOM_STATUS_CHANGED
reloads the stats plus the affected arrivals / departures tab and in-house, and CHANGE_IN_BOOK_STATUS cancelling (003) a
booking whose stay covers the selected day reloads the stats plus cancellations.

## Properties

| Property     | Attribute    | Description                                                    | Type     | Default     |
| ------------ | ------------ | -------------------------------------------------------------- | -------- | ----------- |
| `baseUrl`    | `base-url`   |                                                                | `string` | `undefined` |
| `baseurl`    | `baseurl`    | API base URL override.                                         | `string` | `undefined` |
| `language`   | `language`   | Two-letter language code used for translations and API locale. | `string` | `'en'`      |
| `p`          | `p`          | Property alias (aname), used when `propertyid` is missing.     | `string` | `undefined` |
| `propertyid` | `propertyid` | ID of the property (hotel).                                    | `number` | `undefined` |
| `ticket`     | `ticket`     | Authentication token issued by the PMS backend.                | `string` | `undefined` |


## Dependencies

### Used by

 - [ir-secure-tasks](../ir-secure-tasks)

### Depends on

- [ir-dashboard-arrivals](ir-dashboard-arrivals)
- [ir-dashboard-departures](ir-dashboard-departures)
- [ir-dashboard-bookings-table](ir-dashboard-bookings-table)
- [ir-custom-button](../ui/ir-custom-button)
- [ir-dialog](../ui/ir-dialog)
- [ir-page](../ui/ir-page)
- [ir-dashboard-stats](ir-dashboard-stats)
- [ir-booking-details-drawer](../ir-booking-details/ir-booking-details-drawer)
- [ir-payment-folio](../ir-booking-details/ir-payment-details/ir-payment-folio)
- [ir-rate-parity-drawer](../ir-rate-parity-drawer)

### Graph
```mermaid
graph TD;
  ir-dashboard --> ir-dashboard-arrivals
  ir-dashboard --> ir-dashboard-departures
  ir-dashboard --> ir-dashboard-bookings-table
  ir-dashboard --> ir-custom-button
  ir-dashboard --> ir-dialog
  ir-dashboard --> ir-page
  ir-dashboard --> ir-dashboard-stats
  ir-dashboard --> ir-booking-details-drawer
  ir-dashboard --> ir-payment-folio
  ir-dashboard --> ir-rate-parity-drawer
  ir-dashboard-arrivals --> ir-arrivals-table
  ir-dashboard-arrivals --> ir-room-guests
  ir-arrivals-table --> ir-booking-number-cell
  ir-arrivals-table --> ir-booked-by-cell
  ir-arrivals-table --> ir-guest-name-cell
  ir-arrivals-table --> ir-unit-cell
  ir-arrivals-table --> ir-dates-cell
  ir-arrivals-table --> ir-balance-cell
  ir-arrivals-table --> ir-actions-cell
  ir-arrivals-table --> ir-empty-state
  ir-arrivals-table --> ir-custom-button
  ir-arrivals-table --> ir-pagination
  ir-unit-cell --> ir-unit-tag
  ir-balance-cell --> ir-custom-button
  ir-actions-cell --> ir-custom-button
  ir-pagination --> ir-custom-button
  ir-room-guests --> ir-drawer
  ir-room-guests --> ir-room-guests-form
  ir-room-guests --> ir-custom-button
  ir-room-guests-form --> ir-spinner
  ir-room-guests-form --> ir-validator
  ir-room-guests-form --> ir-input
  ir-room-guests-form --> ir-country-picker
  ir-country-picker --> ir-picker
  ir-country-picker --> ir-picker-item
  ir-country-picker --> ir-input-text
  ir-dashboard-departures --> ir-departures-table
  ir-dashboard-departures --> ir-checkout-dialog
  ir-dashboard-departures --> ir-invoice
  ir-departures-table --> ir-booking-number-cell
  ir-departures-table --> ir-booked-by-cell
  ir-departures-table --> ir-guest-name-cell
  ir-departures-table --> ir-unit-cell
  ir-departures-table --> ir-dates-cell
  ir-departures-table --> ir-balance-cell
  ir-departures-table --> ir-actions-cell
  ir-departures-table --> ir-empty-state
  ir-departures-table --> ir-custom-button
  ir-departures-table --> ir-pagination
  ir-checkout-dialog --> ir-input
  ir-checkout-dialog --> ir-custom-button
  ir-checkout-dialog --> ir-dialog
  ir-checkout-dialog --> ir-spinner
  ir-checkout-dialog --> ir-payment-folio
  ir-payment-folio --> ir-drawer
  ir-payment-folio --> ir-payment-folio-form
  ir-payment-folio --> ir-custom-button
  ir-payment-folio-form --> ir-date-select
  ir-payment-folio-form --> ir-validator
  ir-payment-folio-form --> ir-input
  ir-date-select --> ir-input
  ir-date-select --> ir-air-date-picker
  ir-invoice --> ir-drawer
  ir-invoice --> ir-invoice-form
  ir-invoice --> ir-custom-button
  ir-invoice --> ir-fiscal-document-preview
  ir-invoice-form --> ir-spinner
  ir-invoice-form --> ir-date-select
  ir-invoice-form --> ir-booking-billing-recipient
  ir-invoice-form --> ir-empty-state
  ir-booking-billing-recipient --> ir-booking-company-dialog
  ir-booking-company-dialog --> ir-dialog
  ir-booking-company-dialog --> ir-booking-company-form
  ir-booking-company-dialog --> ir-custom-button
  ir-booking-company-form --> ir-input
  ir-fiscal-document-preview --> ir-cl-fiscal-document-preview
  ir-fiscal-document-preview --> ir-guest-document-preview
  ir-cl-fiscal-document-preview --> ir-spinner
  ir-cl-fiscal-document-preview --> ir-pdf-viewer
  ir-cl-fiscal-document-preview --> ir-preview-screen-dialog
  ir-cl-fiscal-document-preview --> ir-custom-button
  ir-cl-fiscal-document-preview --> ir-fd-confirm-dialog
  ir-preview-screen-dialog --> ir-dialog
  ir-preview-screen-dialog --> ir-custom-button
  ir-fd-confirm-dialog --> ir-dialog
  ir-fd-confirm-dialog --> ir-input
  ir-fd-confirm-dialog --> ir-custom-button
  ir-guest-document-preview --> ir-pdf-viewer
  ir-guest-document-preview --> ir-spinner
  ir-guest-document-preview --> ir-preview-screen-dialog
  ir-guest-document-preview --> ir-custom-button
  ir-dashboard-bookings-table --> ir-booking-number-cell
  ir-dashboard-bookings-table --> ir-booked-by-cell
  ir-dashboard-bookings-table --> ir-unit-cell
  ir-dashboard-bookings-table --> ir-dates-cell
  ir-dashboard-bookings-table --> ir-balance-cell
  ir-dashboard-bookings-table --> ir-status-activity-cell
  ir-dashboard-bookings-table --> ir-guest-name-cell
  ir-dashboard-bookings-table --> ir-empty-state
  ir-status-activity-cell --> ir-booking-status-tag
  ir-page --> ir-interceptor
  ir-page --> ir-toast
  ir-interceptor --> ir-otp-modal
  ir-otp-modal --> ir-dialog
  ir-otp-modal --> ir-spinner
  ir-otp-modal --> ir-otp
  ir-otp-modal --> ir-custom-button
  ir-toast --> ir-toast-provider
  ir-toast-provider --> ir-toast-item
  ir-dashboard-stats --> ir-dashboard-date-navigator
  ir-booking-details-drawer --> ir-drawer
  ir-booking-details-drawer --> ir-booking-details
  ir-booking-details --> ir-spinner
  ir-booking-details --> ir-toast
  ir-booking-details --> ir-interceptor
  ir-booking-details --> ir-booking-header
  ir-booking-details --> ir-reservation-information
  ir-booking-details --> ir-booking-rooms
  ir-booking-details --> ir-extra-services
  ir-booking-details --> ir-pickup-view
  ir-booking-details --> ir-payment-details
  ir-booking-details --> ir-dialog
  ir-booking-details --> ir-custom-button
  ir-booking-details --> ir-room-guests
  ir-booking-details --> ir-extra-service-config
  ir-booking-details --> ir-pickup
  ir-booking-details --> ir-billing-drawer
  ir-booking-details --> ir-guest-info-drawer
  ir-booking-details --> ir-payment-folio
  ir-booking-details --> ir-booking-editor-drawer
  ir-booking-details --> ir-fiscal-document-preview
  ir-booking-header --> ir-pms-logs
  ir-booking-header --> ir-custom-button
  ir-booking-header --> ir-booking-status-tag
  ir-booking-header --> ir-dialog
  ir-booking-header --> ir-events-log-drawer
  ir-booking-header --> ir-booking-source-editor-dialog
  ir-pms-logs --> ir-spinner
  ir-pms-logs --> ir-custom-button
  ir-events-log-drawer --> ir-drawer
  ir-events-log-drawer --> ir-events-log
  ir-events-log --> ir-empty-state
  ir-booking-source-editor-dialog --> ir-dialog
  ir-booking-source-editor-dialog --> ir-booking-source-editor-form
  ir-booking-source-editor-dialog --> ir-custom-button
  ir-booking-source-editor-form --> ir-booking-assign-items
  ir-booking-assign-items --> ir-unit-tag
  ir-booking-assign-items --> ir-date-view
  ir-reservation-information --> ir-label
  ir-reservation-information --> ir-custom-button
  ir-reservation-information --> ota-label
  ir-reservation-information --> ir-booking-extra-note
  ir-reservation-information --> ir-booking-company-dialog
  ir-booking-extra-note --> ir-dialog
  ir-booking-extra-note --> ir-custom-button
  ir-booking-rooms --> ir-room
  ir-booking-rooms --> ir-date-view
  ir-booking-rooms --> ir-custom-button
  ir-room --> ir-room-header
  ir-room --> ir-room-details
  ir-room --> ir-room-breakdown
  ir-room --> ir-room-extra-services
  ir-room --> ir-assignment-toggle-dialog
  ir-room --> ir-dialog
  ir-room --> ir-custom-button
  ir-room --> ir-checkout-dialog
  ir-room --> ir-invoice
  ir-room --> ir-booking-pricing-drawer
  ir-room --> ir-hb-preference-dialog
  ir-room --> ir-departure-time-dialog
  ir-room --> ir-arrival-time-dialog
  ir-room-header --> ir-custom-button
  ir-room-details --> ir-date-view
  ir-room-details --> ir-unit-tag
  ir-room-details --> ir-custom-button
  ir-room-breakdown --> ir-cl-status-tag
  ir-room-breakdown --> ir-label
  ir-room-extra-services --> ir-extra-service
  ir-room-extra-services --> ir-custom-button
  ir-extra-service --> ir-cl-status-tag
  ir-extra-service --> ir-date-view
  ir-extra-service --> ir-unit-tag
  ir-extra-service --> ir-assignment-toggle-dialog
  ir-extra-service --> ir-dialog
  ir-extra-service --> ir-custom-button
  ir-assignment-toggle-dialog --> ir-dialog
  ir-assignment-toggle-dialog --> ir-custom-button
  ir-booking-pricing-drawer --> ir-drawer
  ir-booking-pricing-drawer --> ir-booking-pricing-form
  ir-booking-pricing-drawer --> ir-custom-button
  ir-booking-pricing-form --> ir-spinner
  ir-booking-pricing-form --> ir-validator
  ir-booking-pricing-form --> ir-input
  ir-hb-preference-dialog --> ir-dialog
  ir-hb-preference-dialog --> ir-custom-button
  ir-departure-time-dialog --> ir-dialog
  ir-departure-time-dialog --> ir-unit-tag
  ir-departure-time-dialog --> ir-validator
  ir-departure-time-dialog --> ir-input
  ir-departure-time-dialog --> ir-custom-button
  ir-arrival-time-dialog --> ir-dialog
  ir-arrival-time-dialog --> ir-unit-tag
  ir-arrival-time-dialog --> ir-validator
  ir-arrival-time-dialog --> ir-input
  ir-arrival-time-dialog --> ir-custom-button
  ir-extra-services --> ir-extra-service
  ir-extra-services --> ir-custom-button
  ir-extra-services --> ir-empty-state
  ir-pickup-view --> ir-cl-status-tag
  ir-pickup-view --> ir-custom-button
  ir-pickup-view --> ir-empty-state
  ir-payment-details --> ir-payment-summary
  ir-payment-details --> ir-booking-guarantee
  ir-payment-details --> ir-applicable-policies
  ir-payment-details --> ir-custom-button
  ir-payment-details --> ir-booking-city-ledger
  ir-payment-details --> ir-payments-folio
  ir-payment-details --> ir-void-document-dialog
  ir-payment-details --> ir-dialog
  ir-payment-summary --> ir-payment-analytics
  ir-booking-guarantee --> ir-label
  ir-booking-guarantee --> ir-button
  ir-button --> ir-icons
  ir-applicable-policies --> ir-custom-button
  ir-applicable-policies --> ir-icons
  ir-booking-city-ledger --> ir-empty-state
  ir-booking-city-ledger --> ir-cl-status-tag
  ir-booking-city-ledger --> ir-custom-button
  ir-booking-city-ledger --> ir-spinner
  ir-booking-city-ledger --> ir-city-ledger-transaction-drawer
  ir-booking-city-ledger --> ir-dialog
  ir-city-ledger-transaction-drawer --> ir-drawer
  ir-city-ledger-transaction-drawer --> ir-city-ledger-transaction-form
  ir-city-ledger-transaction-drawer --> ir-custom-button
  ir-city-ledger-transaction-form --> ir-validator
  ir-city-ledger-transaction-form --> ir-date-select
  ir-city-ledger-transaction-form --> ir-input
  ir-city-ledger-transaction-form --> ir-cl-opening-balance-fields
  ir-city-ledger-transaction-form --> ir-cl-payment-fields
  ir-city-ledger-transaction-form --> ir-cl-adjustment-fields
  ir-city-ledger-transaction-form --> ir-cl-credit-note-fields
  ir-city-ledger-transaction-form --> ir-cl-debit-note-fields
  ir-city-ledger-transaction-form --> ir-spinner
  ir-cl-opening-balance-fields --> ir-validator
  ir-cl-payment-fields --> ir-validator
  ir-cl-adjustment-fields --> ir-validator
  ir-cl-credit-note-fields --> ir-cl-invoice-select
  ir-cl-invoice-select --> ir-validator
  ir-cl-debit-note-fields --> ir-cl-invoice-select
  ir-payments-folio --> ir-payment-item
  ir-payments-folio --> ir-empty-state
  ir-payments-folio --> ir-custom-button
  ir-void-document-dialog --> ir-dialog
  ir-void-document-dialog --> ir-custom-button
  ir-extra-service-config --> ir-drawer
  ir-extra-service-config --> ir-extra-service-config-form
  ir-extra-service-config --> ir-custom-button
  ir-extra-service-config-form --> ir-validator
  ir-extra-service-config-form --> ir-date-select
  ir-extra-service-config-form --> ir-input
  ir-extra-service-config-form --> ir-service-assignee-select
  ir-pickup --> ir-drawer
  ir-pickup --> ir-pickup-form
  ir-pickup --> ir-custom-button
  ir-pickup-form --> ir-validator
  ir-pickup-form --> ir-date-select
  ir-pickup-form --> ir-input
  ir-pickup-form --> ir-service-assignee-select
  ir-billing-drawer --> ir-drawer
  ir-billing-drawer --> ir-billing
  ir-billing --> ir-guest-billing
  ir-billing --> ir-agent-billing
  ir-guest-billing --> ir-spinner
  ir-guest-billing --> ir-custom-button
  ir-guest-billing --> ir-empty-state
  ir-guest-billing --> ir-invoice
  ir-guest-billing --> ir-void-document-dialog
  ir-agent-billing --> ir-spinner
  ir-agent-billing --> ir-custom-button
  ir-agent-billing --> ir-city-ledger-fiscal-documents-table
  ir-agent-billing --> ir-cl-invoice-dialog
  ir-city-ledger-fiscal-documents-table --> ir-cl-status-tag
  ir-city-ledger-fiscal-documents-table --> ir-custom-button
  ir-city-ledger-fiscal-documents-table --> ir-spinner
  ir-city-ledger-fiscal-documents-table --> ir-fd-confirm-dialog
  ir-cl-invoice-dialog --> ir-dialog
  ir-cl-invoice-dialog --> ir-cl-invoice-form
  ir-cl-invoice-dialog --> ir-custom-button
  ir-cl-invoice-form --> ir-date-range-filter
  ir-date-range-filter --> ir-date-select
  ir-date-range-filter --> ir-custom-button
  ir-guest-info-drawer --> ir-drawer
  ir-guest-info-drawer --> ir-guest-info-form
  ir-guest-info-drawer --> ir-custom-button
  ir-guest-info-form --> ir-spinner
  ir-guest-info-form --> ir-validator
  ir-guest-info-form --> ir-input
  ir-guest-info-form --> ir-country-picker
  ir-guest-info-form --> ir-mobile-input
  ir-mobile-input --> ir-input
  ir-booking-editor-drawer --> ir-custom-button
  ir-booking-editor-drawer --> ir-drawer
  ir-booking-editor-drawer --> ir-booking-editor
  ir-booking-editor --> ir-spinner
  ir-booking-editor --> ir-interceptor
  ir-booking-editor --> ir-booking-editor-header
  ir-booking-editor --> igl-day-use-unit-list
  ir-booking-editor --> igl-room-type
  ir-booking-editor --> ir-booking-editor-form
  ir-booking-editor-header --> ir-validator
  ir-booking-editor-header --> ir-picker
  ir-booking-editor-header --> ir-picker-item
  ir-booking-editor-header --> ir-date-select
  ir-booking-editor-header --> ir-date-range
  ir-booking-editor-header --> ir-custom-button
  ir-date-range --> ir-input
  ir-date-range --> ir-custom-date-range
  igl-day-use-unit-list --> ir-empty-state
  igl-day-use-unit-list --> ir-input
  igl-day-use-unit-list --> ir-custom-button
  igl-room-type --> igl-rate-plan
  igl-rate-plan --> ir-input
  igl-rate-plan --> ir-custom-button
  ir-booking-editor-form --> ir-date-view
  ir-booking-editor-form --> ir-booking-editor-day-use
  ir-booking-editor-form --> igl-application-info
  ir-booking-editor-form --> ir-picker
  ir-booking-editor-form --> ir-picker-item
  ir-booking-editor-form --> ir-custom-button
  ir-booking-editor-form --> ir-booking-editor-guest-form
  ir-booking-editor-form --> ir-service-assignee-select
  ir-booking-editor-day-use --> ir-unit-tag
  ir-booking-editor-day-use --> ir-validator
  ir-booking-editor-day-use --> ir-input
  igl-application-info --> ir-validator
  igl-application-info --> ir-input
  ir-booking-editor-guest-form --> ir-input
  ir-booking-editor-guest-form --> ir-validator
  ir-booking-editor-guest-form --> ir-country-picker
  ir-booking-editor-guest-form --> ir-mobile-input
  ir-rate-parity-drawer --> ir-custom-button
  ir-rate-parity-drawer --> ir-drawer
  ir-secure-tasks --> ir-dashboard
  style ir-dashboard fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
