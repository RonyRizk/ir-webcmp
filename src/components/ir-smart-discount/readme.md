# ir-smart-discount



<!-- Auto Generated Below -->


## Overview

Smart discount settings of a property, which hotels know as the Direct Rate Optimizer: whether its direct price follows
the lowest OTA price, and whether it matches it or by how many percent it stays under it. Its
Save button stores them, and so does calling `save()` or submitting the form it is in or that `form` names.

## Properties

| Property     | Attribute     | Description                                                                                                          | Type                                                                 | Default     |
| ------------ | ------------- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ----------- |
| `appearance` | `appearance`  | The card's look, as on `wa-card`. The default has no visible border, background or shadow.                           | `"accent" \| "filled" \| "filled-outlined" \| "outlined" \| "plain"` | `'plain'`   |
| `baseurl`    | `baseurl`     | API base URL override.                                                                                               | `string`                                                             | `undefined` |
| `form`       | `form`        | Id of the form whose submission saves the settings. Without it, the form around the component does, if there is one. | `string`                                                             | `undefined` |
| `hideSwitch` | `hide-switch` | Leaves the switch out: saving then always turns the discount on.                                                     | `boolean`                                                            | `false`     |
| `label`      | `label`       | Title of the card. Without it, the card has none.                                                                    | `string`                                                             | `undefined` |
| `language`   | `language`    | Two-letter language code used for translations and API locale.                                                       | `string`                                                             | `''`        |
| `propertyid` | `propertyid`  | ID of the property (hotel) the settings belong to.                                                                   | `number`                                                             | `undefined` |
| `ticket`     | `ticket`      | Authentication token issued by the PMS backend. Leave it out inside a component that already set one.                | `string`                                                             | `undefined` |


## Methods

### `save() => Promise<boolean>`

Stores the settings that changed, each with its own request, and tells the user. Resolves to whether they are all
stored: false when the percentage is missing, a request failed, or there is nothing to save yet.

#### Returns

Type: `Promise<boolean>`




## Shadow Parts

| Part                      | Description                                                                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------------ |
| `"base"`                  | The Save button itself.                                                                                |
| `"callout"`               | The note about the next update.                                                                        |
| `"callout-icon"`          | The wrapper around the note's icon.                                                                    |
| `"callout-message"`       | The text of the note.                                                                                  |
| `"callout-symbol"`        | The note's icon.                                                                                       |
| `"callout-symbol-svg"`    | The drawing of the note's icon.                                                                        |
| `"card"`                  | The card around the settings. Set `--spacing` on it to change the space inside.                        |
| `"card-body"`             | The inside of the card, under its header.                                                              |
| `"card-body-content"`     | Inside `card-body`: holds the content, and the loader over it.                                         |
| `"card-description"`      | The sentence under the title.                                                                          |
| `"card-description-name"` | The feature's name in that sentence.                                                                   |
| `"card-header"`           | The top of the card.                                                                                   |
| `"card-header-content"`   | Inside `card-header`: the row with the title and the switch.                                           |
| `"card-heading"`          | The title and its description.                                                                         |
| `"card-title"`            | The title, when `label` sets one.                                                                      |
| `"card-title-heading"`    | The `h4` around the title. Style `card-title` instead for the text, whose color can't be changed here. |
| `"content"`               | The dropdown, the note and the Save button. Set `max-inline-size` on it to change how wide they get.   |
| `"label"`                 | The Save button's text.                                                                                |
| `"loader"`                | Covers the content while the settings load.                                                            |
| `"loader-spinner"`        | The spinner in the loader.                                                                             |
| `"loader-spinner-base"`   | The spinner's drawing.                                                                                 |
| `"option"`                | An option.                                                                                             |
| `"option-checked-icon"`   | The check mark of the chosen option.                                                                   |
| `"option-label"`          | The text of an option.                                                                                 |
| `"save-button"`           | The Save button's place in the content. Its look is on the parts below, named by `ir-custom-button`.   |
| `"select"`                | The dropdown.                                                                                          |
| `"select-combobox"`       | The dropdown's box.                                                                                    |
| `"select-display-input"`  | The chosen option's text.                                                                              |
| `"select-expand-icon"`    | The dropdown's arrow.                                                                                  |
| `"select-form-control"`   | The wrapper inside the dropdown.                                                                       |
| `"select-input"`          | The wrapper around the dropdown's box and its list.                                                    |
| `"select-label"`          | The dropdown's label, only there for screen readers.                                                   |
| `"select-listbox"`        | The list of options.                                                                                   |
| `"spinner"`               | The Save button's spinner while saving.                                                                |
| `"switch"`                | The switch with its On or Off label.                                                                   |
| `"switch-base"`           | The wrapper inside the switch.                                                                         |
| `"switch-control"`        | The track of the switch.                                                                               |
| `"switch-label"`          | The label of the switch.                                                                               |
| `"switch-name"`           | What the switch turns on, only there for screen readers.                                               |
| `"switch-state"`          | The word On or Off.                                                                                    |
| `"switch-state-on"`       | The same word, only while on.                                                                          |
| `"switch-thumb"`          | The knob of the switch.                                                                                |


## Dependencies

### Used by

 - [ir-rate-parity-drawer](../ir-rate-parity-drawer)

### Depends on

- [ir-custom-button](../ui/ir-custom-button)

### Graph
```mermaid
graph TD;
  ir-smart-discount --> ir-custom-button
  ir-rate-parity-drawer --> ir-smart-discount
  style ir-smart-discount fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
