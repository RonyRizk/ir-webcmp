# ir-phone-country-list



<!-- Auto Generated Below -->


## Overview

The searchable list `ir-phone-picker` opens. It is only in the page while open, so a closed picker
costs no rows, and typing a phone number never renders this list again.

## Properties

| Property    | Attribute | Description                            | Type         | Default     |
| ----------- | --------- | -------------------------------------- | ------------ | ----------- |
| `countries` | --        | The countries to choose from.          | `ICountry[]` | `[]`        |
| `selected`  | --        | The country the number belongs to now. | `ICountry`   | `undefined` |


## Events

| Event            | Description                               | Type                    |
| ---------------- | ----------------------------------------- | ----------------------- |
| `country-cancel` | Fires when the user gives up with Escape. | `CustomEvent<void>`     |
| `country-pick`   | Fires with the country the user picked.   | `CustomEvent<ICountry>` |


## Shadow Parts

| Part        | Description |
| ----------- | ----------- |
| `"empty"`   |             |
| `"listbox"` |             |
| `"option"`  |             |
| `"search"`  |             |


## Dependencies

### Used by

 - [ir-phone-picker](..)

### Graph
```mermaid
graph TD;
  ir-phone-picker --> ir-phone-country-list
  style ir-phone-country-list fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
