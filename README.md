# Entry Timestamp (Logseq plugin)

Press **Enter** to create a new block and it starts with a timestamp.

- On journal / date pages: time only (`13:24 `)
- On other pages: `12/10/2025 13:24 `

## Install (development)
```
npm install && npm run build
```
Logseq → Settings → Advanced → enable Developer mode → Plugins → **Load unpacked plugin** → select this folder.

## Settings
| Setting | Default |
|---|---|
| Format on date pages | `HH:mm` |
| Format on other pages | `DD/MM/YYYY HH:mm` |
| Separator | one space |
| Timestamp emphasis | none / italic / bold / bold-italic |
| Date style for `{date}` | short / long |
| Locale | system |

Template tokens: `YYYY YY MMMM MMM MM M dddd ddd DD D HH H hh h mm m ss s A a`,
presets `{date}` (follows Date style), `{dateShort}`, `{dateLong}`. Literal text goes in `[brackets]`.
Example: `{dateLong} [at] h:mm a` → `October 12, 2025 at 1:24 pm`.

## Behavior notes
The timestamp is only inserted into a *newly created, empty* block after Enter. It is skipped for
Shift/Ctrl/Cmd/Alt+Enter, autocomplete selections, and when Enter splits text mid-block.

`npm test` runs the formatter tests.
