# ir-rate-parity-drawer

<!-- Auto Generated Below -->


## Overview

Google Hotels rate parity details for one property: the official website rate against the
lowest reseller rate, and the smart discount that closes the gap. The rates come in as `item`; only the smart discount
loads and saves by itself, with the ticket its host already set.

## Properties

| Property    | Attribute    | Description                                                                                                        | Type                  | Default     |
| ----------- | ------------ | ------------------------------------------------------------------------------------------------------------------ | --------------------- | ----------- |
| `checkedAt` | `checked-at` | When the run that produced `item` checked the rates (the alert's `run_datetime_utc`, UTC). Omitted, no dates show. | `string`              | `undefined` |
| `item`      | --           | The alert row to display.                                                                                          | `RateParityAlertItem` | `undefined` |
| `open`      | `open`       |                                                                                                                    | `boolean`             | `undefined` |


## Events

| Event                    | Description                           | Type                                |
| ------------------------ | ------------------------------------- | ----------------------------------- |
| `rateParityDrawerClosed` | Emitted when the drawer is dismissed. | `CustomEvent<{ source: Element; }>` |


## Dependencies

### Used by

 - [ir-rate-parity-alert](../ir-rate-parity-alert)
 - [ir-rate-parity-banner](../ir-rate-parity-banner)

### Depends on

- [ir-custom-button](../ui/ir-custom-button)
- [ir-smart-discount](../ir-smart-discount)
- [ir-drawer](../ir-drawer)

### Graph
```mermaid
graph TD;
  ir-rate-parity-drawer --> ir-custom-button
  ir-rate-parity-drawer --> ir-smart-discount
  ir-rate-parity-drawer --> ir-drawer
  ir-smart-discount --> ir-custom-button
  ir-rate-parity-alert --> ir-rate-parity-drawer
  ir-rate-parity-banner --> ir-rate-parity-drawer
  style ir-rate-parity-drawer fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
