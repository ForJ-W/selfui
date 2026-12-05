# SelfUI Web renderer

The Web renderer remains the existing set of React DOM packages:

- `@selfui/core`
- `@selfui/utils`
- `@selfui/application`
- `@selfui/auth`
- `@selfui/account`

Web-native UI means semantic HTML and browser behavior. The shared
`native/contracts` manifest maps Button, TextField, Switch, Select and
CheckboxField to the existing `Button`, `Switch`, `Select` and `CheckboxField`
exports plus a `TextField` composition over the existing `Field` and `Input`
primitives. `npm run native:check` verifies those renderers
still exist and that the semantic colors, motion and font weights in
`packages/core/src/styles.css` match the cross-platform token source.

Do not move native shell or platform runtime code into these packages.
