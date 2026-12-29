# ir-country-cities-table



<!-- Auto Generated Below -->


## Properties

| Property           | Attribute            | Description                                              | Type                                                                                                                                                                                                                                                  | Default     |
| ------------------ | -------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `cities`           | --                   |                                                          | `{ name?: string; id?: number; permalink?: string; latitude?: number; longitude?: number; gmt_offset?: number; pois?: { name?: string; id?: number; latitude?: number; longitude?: number; is_pickup_location?: boolean; is_area?: boolean; }[]; }[]` | `[]`        |
| `countryGmtOffset` | `country-gmt-offset` | Shown for the cities that follow their country's offset. | `number`                                                                                                                                                                                                                                              | `undefined` |
| `gmtOffsets`       | --                   | The offsets a city can have of its own.                  | `number[]`                                                                                                                                                                                                                                            | `[]`        |


## Events

| Event        | Description                                                 | Type                                                                                                                                                                                                                                                             |
| ------------ | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cityChange` | A city edited in the table itself, with the change applied. | `CustomEvent<{ name?: string; id?: number; permalink?: string; latitude?: number; longitude?: number; gmt_offset?: number; pois?: { name?: string; id?: number; latitude?: number; longitude?: number; is_pickup_location?: boolean; is_area?: boolean; }[]; }>` |
| `createCity` |                                                             | `CustomEvent<void>`                                                                                                                                                                                                                                              |
| `editCity`   |                                                             | `CustomEvent<{ name?: string; id?: number; permalink?: string; latitude?: number; longitude?: number; gmt_offset?: number; pois?: { name?: string; id?: number; latitude?: number; longitude?: number; is_pickup_location?: boolean; is_area?: boolean; }[]; }>` |
| `removeCity` |                                                             | `CustomEvent<{ name?: string; id?: number; permalink?: string; latitude?: number; longitude?: number; gmt_offset?: number; pois?: { name?: string; id?: number; latitude?: number; longitude?: number; is_pickup_location?: boolean; is_area?: boolean; }[]; }>` |


## Dependencies

### Used by

 - [ir-country-editor-drawer](..)

### Depends on

- [ir-editable-cell](../../../ui/ir-editable-cell)
- [ir-custom-button](../../../ui/ir-custom-button)
- [ir-input](../../../ui/ir-input)
- [ir-empty-state](../../../ir-empty-state)
- [ir-pagination](../../../ir-pagination)

### Graph
```mermaid
graph TD;
  ir-country-cities-table --> ir-editable-cell
  ir-country-cities-table --> ir-custom-button
  ir-country-cities-table --> ir-input
  ir-country-cities-table --> ir-empty-state
  ir-country-cities-table --> ir-pagination
  ir-editable-cell --> ir-input
  ir-editable-cell --> ir-date-select
  ir-date-select --> ir-input
  ir-date-select --> ir-air-date-picker
  ir-pagination --> ir-custom-button
  ir-country-editor-drawer --> ir-country-cities-table
  style ir-country-cities-table fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
