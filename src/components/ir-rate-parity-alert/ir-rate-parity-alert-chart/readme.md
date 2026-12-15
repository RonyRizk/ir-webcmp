# ir-rate-parity-alert-chart



<!-- Auto Generated Below -->


## Overview

Ranks the given properties by how far their direct rate is above the lowest OTA.

## Properties

| Property | Attribute | Description         | Type                    | Default |
| -------- | --------- | ------------------- | ----------------------- | ------- |
| `items`  | --        | Properties to rank. | `RateParityAlertItem[]` | `[]`    |


## Dependencies

### Used by

 - [ir-rate-parity-alert](..)

### Depends on

- [ir-empty-state](../../ir-empty-state)

### Graph
```mermaid
graph TD;
  ir-rate-parity-alert-chart --> ir-empty-state
  ir-rate-parity-alert --> ir-rate-parity-alert-chart
  style ir-rate-parity-alert-chart fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
