# Entry Timestamp for Logseq

A Logseq plugin that stamps each entry with the time it was written. Type your note, press **Enter**, and the block you just wrote gets a timestamp at its start.

```
13:24 Called the contractor about the quote        ← on a journal page
12/10/2025 13:24 Draft the plugin README           ← on any other page
```

## Features

- **Context-aware default.** On journal / date pages you get just the time (`13:24`). On every other page you get date and time (`12/10/2025 13:24`).
- **Fully customizable format** via a template (see below), with separate templates for date pages and other pages.
- **Separator** between timestamp and text (default: one space).
- **Emphasis:** render the timestamp in *italics*, **bold**, or both.
- **Long or short dates** with the `{date}` preset, optionally localized (e.g. `pt-BR`).
- **Modifier key (Alt+Enter by default)** to skip the timestamp for one entry, or to flip the plugin into opt-in mode where only Modifier+Enter stamps.
- Smart about existing content: goes after `TODO` / `DOING` markers and `##` heading hashes, never stamps an empty block, and never stamps a block twice.

## Install

Not on the marketplace yet, so load it as an unpacked plugin:

```sh
git clone https://github.com/duliomatos1/logseq-entry-timestamp.git
cd logseq-entry-timestamp
npm install && npm run build
```

Then in Logseq: **Settings → Advanced → Developer mode**, then **Plugins → Load unpacked plugin** and select the cloned folder.

## Settings

| Setting | Default | Notes |
|---|---|---|
| Format on date pages | `HH:mm` | Template, see below |
| Format on other pages | `DD/MM/YYYY HH:mm` | Template, see below |
| Separator | ` ` (one space) | Text between timestamp and entry |
| Timestamp emphasis | none | none / italic / bold / bold-italic (wraps the timestamp only) |
| Date style for `{date}` | short | short → `12/10/2025`, long → `October 12, 2025` |
| Locale | system | BCP 47 tag such as `pt-BR`; affects month/weekday names and `{date}` |
| Modifier key | alt | alt / ctrl / meta / shift |
| Modifier behavior | skip | `skip`: Enter stamps, Modifier+Enter doesn't. `only`: Enter doesn't stamp, Modifier+Enter does |

### Format templates

| Token | Meaning | Token | Meaning |
|---|---|---|---|
| `YYYY` `YY` | year | `HH` `H` | hour, 24h |
| `MMMM` `MMM` | month name | `hh` `h` | hour, 12h |
| `MM` `M` | month number | `mm` `m` | minutes |
| `dddd` `ddd` | weekday name | `ss` `s` | seconds |
| `DD` `D` | day of month | `A` `a` | AM/PM, am/pm |

Presets: `{date}` (follows *Date style*), `{dateShort}`, `{dateLong}`. Literal text goes in `[brackets]`.

| Template | Result |
|---|---|
| `HH:mm` | `13:24` |
| `DD/MM/YYYY HH:mm` | `12/10/2025 13:24` |
| `{dateLong} [at] h:mm a` | `October 12, 2025 at 1:24 pm` |
| `ddd HH:mm` | `Sun 13:24` |

## How it works

Pressing Enter in a block that creates a new block adds the timestamp to the start of the block you just left. The time used is the moment you pressed Enter. Logseq ignores Alt+Enter, so the plugin handles modifier+Enter itself by splitting the block at the cursor. It is skipped for empty blocks, autocomplete selections, and blocks that already start with a matching timestamp.

Known limitations: if you change a format, old entries in the previous format will get a second stamp when you press Enter on them. With expanded children, modifier+Enter may place the new block after the children.

## Development

```sh
npm run watch      # rebuild on change (reload the plugin in Logseq to pick it up)
npm run typecheck
npm test           # formatter tests (Node 22.6+)
```

## Releasing

Push a tag like `v0.1.0` (matching `package.json`). The `Build plugin` workflow runs typecheck and tests, builds, and publishes a GitHub release with `logseq-entry-timestamp.zip` attached. `marketplace/manifest.json` is the file to submit to [logseq/marketplace](https://github.com/logseq/marketplace) under `packages/logseq-entry-timestamp/` together with `icon.png`.

## License

MIT
