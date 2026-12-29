# ir-city-pois-table



<!-- Auto Generated Below -->


## Properties

| Property | Attribute | Description | Type                                                                                                                        | Default |
| -------- | --------- | ----------- | --------------------------------------------------------------------------------------------------------------------------- | ------- |
| `pois`   | --        |             | `{ name?: string; id?: number; latitude?: number; longitude?: number; is_pickup_location?: boolean; is_area?: boolean; }[]` | `[]`    |


## Events

| Event       | Description                                                              | Type                                                                                                                                   |
| ----------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `createPoi` |                                                                          | `CustomEvent<void>`                                                                                                                    |
| `editPoi`   |                                                                          | `CustomEvent<{ name?: string; id?: number; latitude?: number; longitude?: number; is_pickup_location?: boolean; is_area?: boolean; }>` |
| `poiChange` | A point of interest edited in the table itself, with the change applied. | `CustomEvent<{ name?: string; id?: number; latitude?: number; longitude?: number; is_pickup_location?: boolean; is_area?: boolean; }>` |
| `removePoi` |                                                                          | `CustomEvent<{ name?: string; id?: number; latitude?: number; longitude?: number; is_pickup_location?: boolean; is_area?: boolean; }>` |


## Dependencies

### Used by

 - [ir-city-editor-drawer](..)

### Depends on

- [ir-editable-cell](../../../../ui/ir-editable-cell)
- [ir-custom-button](../../../../ui/ir-custom-button)
- [ir-input](../../../../ui/ir-input)
- [ir-empty-state](../../../../ir-empty-state)
- [ir-pagination](../../../../ir-pagination)

### Graph
```mermaid
graph TD;
  ir-city-pois-table --> ir-editable-cell
  ir-city-pois-table --> ir-custom-button
  ir-city-pois-table --> ir-input
  ir-city-pois-table --> ir-empty-state
  ir-city-pois-table --> ir-pagination
  ir-editable-cell --> ir-input
  ir-editable-cell --> ir-date-select
  ir-date-select --> ir-input
  ir-date-select --> ir-air-date-picker
  ir-pagination --> ir-custom-button
  ir-city-editor-drawer --> ir-city-pois-table
  style ir-city-pois-table fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
