# ir-page



<!-- Auto Generated Below -->


## Properties

| Property           | Attribute     | Description                                                                                                   | Type       | Default     |
| ------------------ | ------------- | ------------------------------------------------------------------------------------------------------------- | ---------- | ----------- |
| `description`      | `description` |                                                                                                               | `string`   | `undefined` |
| `handledEndpoints` | --            | Endpoints that show the embedded interceptor's full-page loader. Omit to keep the interceptor's default list. | `string[]` | `undefined` |
| `label`            | `label`       |                                                                                                               | `string`   | `undefined` |


## Shadow Parts

| Part            | Description |
| --------------- | ----------- |
| `"body"`        |             |
| `"description"` |             |
| `"header"`      |             |
| `"main"`        |             |
| `"title"`       |             |


## Dependencies

### Used by

 - [ir-booking-listing](../../ir-booking-listing)
 - [ir-city-ledger](../../ir-city-ledger)
 - [ir-clone-rates](../../ir-clone-rates)
 - [ir-countries](../../ir-countries)
 - [ir-daily-revenue](../../ir-daily-revenue)
 - [ir-dashboard](../../ir-dashboard)
 - [ir-dp-report](../../ir-dp-report)
 - [ir-extra-services-settings](../../ir-extra-services-settings)
 - [ir-fiscal-documents](../../ir-fiscal-documents)
 - [ir-gap-nights](../../ir-gap-nights)
 - [ir-hk-tasks](../../ir-housekeeping/ir-hk-tasks)
 - [ir-housekeeping](../../ir-housekeeping)
 - [ir-meal-report](../../ir-meal-report)
 - [ir-monthly-bookings-report](../../ir-monthly-bookings-report)
 - [ir-rate-parity-alert](../../ir-rate-parity-alert)
 - [ir-sales-by-channel](../../ir-sales-by-channel)
 - [ir-sales-by-country](../../ir-sales-by-country)
 - [ir-tax-service-categories](../../ir-tax-service-categories)
 - [ir-test-cmp](../../ir-test-cmp)
 - [ir-translations-manager](../../ir-translations-manager)
 - [ir-unbookable-rooms](../../ir-unbookable-rooms)
 - [ir-uninvoiced-bookings](../../ir-uninvoiced-bookings)

### Depends on

- [ir-interceptor](../../ir-interceptor)
- [ir-toast](../ir-toast)

### Graph
```mermaid
graph TD;
  ir-page --> ir-interceptor
  ir-page --> ir-toast
  ir-interceptor --> ir-otp-modal
  ir-otp-modal --> ir-dialog
  ir-otp-modal --> ir-spinner
  ir-otp-modal --> ir-otp
  ir-otp-modal --> ir-custom-button
  ir-toast --> ir-toast-provider
  ir-toast-provider --> ir-toast-item
  ir-booking-listing --> ir-page
  ir-city-ledger --> ir-page
  ir-clone-rates --> ir-page
  ir-countries --> ir-page
  ir-daily-revenue --> ir-page
  ir-dashboard --> ir-page
  ir-dp-report --> ir-page
  ir-extra-services-settings --> ir-page
  ir-fiscal-documents --> ir-page
  ir-gap-nights --> ir-page
  ir-hk-tasks --> ir-page
  ir-housekeeping --> ir-page
  ir-meal-report --> ir-page
  ir-monthly-bookings-report --> ir-page
  ir-rate-parity-alert --> ir-page
  ir-sales-by-channel --> ir-page
  ir-sales-by-country --> ir-page
  ir-tax-service-categories --> ir-page
  ir-test-cmp --> ir-page
  ir-translations-manager --> ir-page
  ir-unbookable-rooms --> ir-page
  ir-uninvoiced-bookings --> ir-page
  style ir-page fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
