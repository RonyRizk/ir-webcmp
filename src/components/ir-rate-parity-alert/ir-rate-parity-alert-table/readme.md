# ir-rate-parity-alert-table



<!-- Auto Generated Below -->


## Properties

| Property | Attribute | Description                                              | Type                    | Default |
| -------- | --------- | -------------------------------------------------------- | ----------------------- | ------- |
| `items`  | --        | Rows to show, already filtered and sorted by the caller. | `RateParityAlertItem[]` | `[]`    |


## Events

| Event                   | Description                                                   | Type                               |
| ----------------------- | ------------------------------------------------------------- | ---------------------------------- |
| `openRateParityDetails` | Emitted when the user asks for a row's channel-level details. | `CustomEvent<RateParityAlertItem>` |


## Dependencies

### Used by

 - [ir-rate-parity-alert](..)

### Depends on

- [ir-custom-button](../../ui/ir-custom-button)
- [ir-empty-state](../../ir-empty-state)

### Graph
```mermaid
graph TD;
  ir-rate-parity-alert-table --> ir-custom-button
  ir-rate-parity-alert-table --> ir-empty-state
  ir-rate-parity-alert --> ir-rate-parity-alert-table
  style ir-rate-parity-alert-table fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
