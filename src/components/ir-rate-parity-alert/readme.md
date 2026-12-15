# ir-rate-parity-alert



<!-- Auto Generated Below -->


## Overview

Google Hotels rate parity alert: properties whose direct rate is undercut by an OTA. Superadmin / MPO only.

## Properties

| Property       | Attribute        | Description                                                                                       | Type               | Default     |
| -------------- | ---------------- | ------------------------------------------------------------------------------------------------- | ------------------ | ----------- |
| `baseUrl`      | `base-url`       |                                                                                                   | `string`           | `undefined` |
| `language`     | `language`       |                                                                                                   | `string`           | `''`        |
| `ticket`       | `ticket`         |                                                                                                   | `string`           | `''`        |
| `userTypeCode` | `user-type-code` | The signed-in user's type: `1` is Super Admin, `4` is MPO. Only a Super Admin gets the chart tab. | `number \| string` | `undefined` |


## Dependencies

### Depends on

- [ir-loading-screen](../ir-loading-screen)
- [ir-rate-parity-alert-filters](ir-rate-parity-alert-filters)
- [ir-rate-parity-alert-table](ir-rate-parity-alert-table)
- [ir-page](../ui/ir-page)
- [ir-rate-parity-alert-chart](ir-rate-parity-alert-chart)
- [ir-rate-parity-drawer](../ir-rate-parity-drawer)

### Graph
```mermaid
graph TD;
  ir-rate-parity-alert --> ir-loading-screen
  ir-rate-parity-alert --> ir-rate-parity-alert-filters
  ir-rate-parity-alert --> ir-rate-parity-alert-table
  ir-rate-parity-alert --> ir-page
  ir-rate-parity-alert --> ir-rate-parity-alert-chart
  ir-rate-parity-alert --> ir-rate-parity-drawer
  ir-rate-parity-alert-filters --> ir-autocomplete
  ir-rate-parity-alert-filters --> ir-autocomplete-option
  ir-rate-parity-alert-filters --> ir-custom-button
  ir-autocomplete --> ir-input
  ir-rate-parity-alert-table --> ir-custom-button
  ir-rate-parity-alert-table --> ir-empty-state
  ir-page --> ir-interceptor
  ir-page --> ir-toast
  ir-interceptor --> ir-otp-modal
  ir-otp-modal --> ir-dialog
  ir-otp-modal --> ir-spinner
  ir-otp-modal --> ir-otp
  ir-otp-modal --> ir-custom-button
  ir-toast --> ir-toast-provider
  ir-toast-provider --> ir-toast-item
  ir-rate-parity-alert-chart --> ir-empty-state
  ir-rate-parity-drawer --> ir-custom-button
  ir-rate-parity-drawer --> ir-drawer
  style ir-rate-parity-alert fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
