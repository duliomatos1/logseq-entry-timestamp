# Entry Timestamp (Logseq plugin)

Press **Enter** and the block you just typed gets a timestamp at its start.

- On journal / date pages: time only (`13:24 your text`)
- On other pages: `12/10/2025 13:24 your text`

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
| Modifier key | alt |
| Modifier behavior | skip (Enter stamps; Alt+Enter doesn't) / only (reverse) |

Template tokens: `YYYY YY MMMM MMM MM M dddd ddd DD D HH H hh h mm m ss s A a`,
presets `{date}` (follows Date style), `{dateShort}`, `{dateLong}`. Literal text goes in `[brackets]`.
Example: `{dateLong} [at] h:mm a` → `October 12, 2025 at 1:24 pm`.

## Behavior notes
The timestamp is added to the start of the block you just typed when you press Enter (after any task marker or heading hashes).
Modifier+Enter is handled by the plugin itself (Logseq ignores Alt+Enter): it splits the block at the cursor, stamping the first part or not depending on the mode. It is skipped for empty blocks, autocomplete selections and other modifier combos.

`npm test` runs the formatter tests.
