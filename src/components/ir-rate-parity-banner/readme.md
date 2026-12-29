# ir-rate-parity-banner



<!-- Auto Generated Below -->


## Overview

Warns a hotel that an OTA undercuts its direct rate, according to the latest Google Hotels rate parity run. It loads
the run itself and shows nothing at all until then, when the run fails to load, or when it doesn't list the property.
It keeps the property's rates in session storage for `cacheDays` days, or until the next Thursday run if that comes
first (see rate-parity-storage.ts).

Clicking the alert opens ir-rate-parity-drawer. Its X asks whether to hide it until the page reloads or, through a
cookie, until the next Thursday run (see rate-parity-dismissal.ts).

It can sit alone on a page or inside another component: it brings an ir-toast and an ir-interceptor only while nothing
else on the page provides them (see page-services.store.ts).

## Properties

| Property     | Attribute    | Description                                                                                                     | Type                                                                  | Default     |
| ------------ | ------------ | --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ----------- |
| `baseurl`    | `baseurl`    | API base URL override.                                                                                          | `string`                                                              | `undefined` |
| `cacheDays`  | `cache-days` | How many days the property's rates stay in session storage once stored. The next Thursday run ends them sooner. | `number`                                                              | `5`         |
| `language`   | `language`   | Two-letter language code used for translations and API locale.                                                  | `string`                                                              | `''`        |
| `propertyid` | `propertyid` | ID of the property (hotel) to check.                                                                            | `number`                                                              | `undefined` |
| `size`       | `size`       | The alert's size: its text, padding, icons and buttons.                                                         | `"l" \| "large" \| "m" \| "medium" \| "s" \| "small" \| "xl" \| "xs"` | `'s'`       |
| `ticket`     | `ticket`     | Authentication token issued by the PMS backend.                                                                 | `string`                                                              | `undefined` |


## Events

| Event                              | Description                                                                                                      | Type                   |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------- |
| `rateParityBannerVisibilityChange` | Emitted with `true` when the alert appears and `false` when it goes away, so the host page can make room for it. | `CustomEvent<boolean>` |


## Shadow Parts

| Part             | Description                                                                                                          |
| ---------------- | -------------------------------------------------------------------------------------------------------------------- |
| `"actions"`      | The wrapper around the X.                                                                                            |
| `"arrow"`        | The arrow icon that ends the sentence. Set `font-size` on it to resize it; it follows the sentence's size otherwise. |
| `"banner"`       | The alert's box. Set `border-radius: 0` on it for square corners. Not `base`, which its buttons already export.      |
| `"dismiss-icon"` | The X icon. Set `font-size` on it to resize it.                                                                      |
| `"icon"`         | The wrapper around the warning icon.                                                                                 |
| `"message"`      | The wrapper around the title and the buttons.                                                                        |
| `"title"`        | The alert's sentence, with the arrow at its end.                                                                     |


## Dependencies

### Depends on

- [ir-custom-button](../ui/ir-custom-button)
- [ir-dialog](../ui/ir-dialog)
- [ir-interceptor](../ir-interceptor)
- [ir-toast](../ui/ir-toast)
- [ir-rate-parity-drawer](../ir-rate-parity-drawer)

### Graph
```mermaid
graph TD;
  ir-rate-parity-banner --> ir-custom-button
  ir-rate-parity-banner --> ir-dialog
  ir-rate-parity-banner --> ir-interceptor
  ir-rate-parity-banner --> ir-toast
  ir-rate-parity-banner --> ir-rate-parity-drawer
  ir-interceptor --> ir-otp-modal
  ir-otp-modal --> ir-dialog
  ir-otp-modal --> ir-spinner
  ir-otp-modal --> ir-otp
  ir-otp-modal --> ir-custom-button
  ir-toast --> ir-toast-provider
  ir-toast-provider --> ir-toast-item
  ir-rate-parity-drawer --> ir-custom-button
  ir-rate-parity-drawer --> ir-smart-discount
  ir-rate-parity-drawer --> ir-drawer
  ir-smart-discount --> ir-custom-button
  style ir-rate-parity-banner fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
