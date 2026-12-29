# ir-phone-picker



<!-- Auto Generated Below -->


## Overview

A phone number field that finds the country by itself: type or paste a full number and the flag follows.

Works in a native `<form>` (value, validation, reset, disabled fieldsets) and inside `ir-validator` with
`value-event="phone-change"`. Style it by part, or by state: `:state(open)`, `:state(filled)`, `:state(invalid)`.

## Properties

| Property      | Attribute      | Description                                                                                  | Type                                                                  | Default     |
| ------------- | -------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ----------- |
| `countries`   | --             | The countries to choose from.                                                                | `ICountry[]`                                                          | `[]`        |
| `countryCode` | `country-code` | ISO code of the selected country. Follows the number as it is typed.                         | `string`                                                              | `undefined` |
| `disabled`    | `disabled`     | Whether the field is disabled.                                                               | `boolean`                                                             | `false`     |
| `hint`        | `hint`         | Help text under the field.                                                                   | `string`                                                              | `undefined` |
| `label`       | `label`        | Visible label.                                                                               | `string`                                                              | `undefined` |
| `name`        | `name`         | The name the number is submitted under.                                                      | `string`                                                              | `undefined` |
| `placeholder` | `placeholder`  | Text shown while the field is empty.                                                         | `string`                                                              | `undefined` |
| `required`    | `required`     | Whether a form needs this number before it can be submitted.                                 | `boolean`                                                             | `false`     |
| `size`        | `size`         | The field's size.                                                                            | `"l" \| "large" \| "m" \| "medium" \| "s" \| "small" \| "xl" \| "xs"` | `'s'`       |
| `value`       | `value`        | The full number in E.164 form. A local number is accepted too, and is read in `countryCode`. | `string`                                                              | `''`        |


## Events

| Event                  | Description                                                                  | Type                                   |
| ---------------------- | ---------------------------------------------------------------------------- | -------------------------------------- |
| `phone-change`         | Fires each time the user changes the number or its country.                  | `CustomEvent<PhonePickerChangeDetail>` |
| `phone-country-change` | Fires when the country changes, picked from the list or found in the number. | `CustomEvent<PhonePickerChangeDetail>` |
| `phone-list-close`     | Fires when the country list closes.                                          | `CustomEvent<void>`                    |
| `phone-list-open`      | Fires when the country list opens.                                           | `CustomEvent<void>`                    |


## Methods

### `focusInput() => Promise<void>`

Moves focus to the number.

#### Returns

Type: `Promise<void>`




## Slots

| Slot      | Description                                      |
| --------- | ------------------------------------------------ |
| `"end"`   | Content after the number, such as a call button. |
| `"hint"`  | Replaces the `hint` text.                        |
| `"label"` | Replaces the `label` text.                       |


## Shadow Parts

| Part          | Description                                |
| ------------- | ------------------------------------------ |
| `"base"`      | The bordered field.                        |
| `"dial-code"` | The dial code in the button.               |
| `"empty"`     | The message shown when no country matches. |
| `"flag"`      | The flag in the button.                    |
| `"hint"`      | The help text.                             |
| `"input"`     | The number input.                          |
| `"label"`     | The label.                                 |
| `"listbox"`   | The scrolling list of countries.           |
| `"option"`    | One country.                               |
| `"search"`    | The search field of the country list.      |
| `"trigger"`   | The button that opens the country list.    |


## Dependencies

### Depends on

- [ir-phone-country-list](ir-phone-country-list)

### Graph
```mermaid
graph TD;
  ir-phone-picker --> ir-phone-country-list
  style ir-phone-picker fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
