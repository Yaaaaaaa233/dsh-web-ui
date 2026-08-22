# dsh-whale-widget

English | [中文](README.zh.md)

DeepSeek account balance whale widget for the DSH web GUI: a floating whale girl in the
bottom-right corner that watches your DeepSeek balance, today usage, and per-turn cost.
This package is a vendored copy of
[MeteorNOX/DeepSeek-Balance-Whale-Widget](https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget)
(MIT, see [VENDOR.md](VENDOR.md)) extended with a first-level **usage display** settings
section that mirrors the widget's hamburger menu and stays in sync with it in both
directions.

## Features

- Floating whale girl with a code-drawn thought bubble: balance, today usage, and per-turn cost.
- Balance: 60s auto refresh plus click-to-refresh, rolling number animation, transient
  failure falls back to the last known balance.
- Today usage: token-free ledger mode (diff-based on balance observations, archived per day)
  or live token mode (platform token, peak/off-peak pricing conversion).
- Per-turn cost: real session usage aggregated per turn, popped as a cost bubble after each turn.
- Drag with quarter-edge snapping, horizontal mirror while snapped left, squash-and-stretch press.
- Burger menu: size, sound set, volume, usage mode, peak copy, thought bubble, per-turn cost,
  auto-close seconds, and scrollbar clearance.
- Usage display settings section (id `usage-display`, order 130): a full mirror of the burger
  menu, applied instantly and synced both ways.

## Architecture

| Piece | Where | Role |
| --- | --- | --- |
| Host | `lib/index.js` | Serves `/dsh-whale/*` routes, injects `widget.js` into the page, aggregates per-turn usage |
| Widget | `lib/index.js` (embedded `WIDGET_JS`) | Vanilla-JS floating widget (DOM/CSS inline, no framework) |
| Settings card | `src/client` -> `lib/client.js` | Registers the `usage-display` settings section and mirrors the menu |
| Config document | `~/.dsh/.dshw-size.json` | The single source of truth for both the menu and the card |

The settings card and the widget menu both read/write `/dsh-whale/size.json`; every write
broadcasts the `dshw-config-changed` window event so the other side re-applies instantly.
No second source of truth exists.

## Usage display settings section

- Seated as a first-level settings page (`settings.section`, id `usage-display`, order 130 —
  the slot the retired `dsh-pet` used).
- Mirrors every burger-menu control: enable switch, size scale + step number, sound set,
  volume, usage mode, peak copy, thought bubble, per-turn cost with auto-close seconds,
  and scrollbar clearance.
- Writes go straight to `/dsh-whale/size.json` (same document the menu persists), so the
  settings page and the on-canvas widget stay consistent immediately.

## Data files

| File | Purpose |
| --- | --- |
| `~/.dsh/.dshw-size.json` | Widget config (scale/sound/modes/enabled) |
| `~/.dsh/.dshw-usage.json` | Ledger-mode usage history (last 30 days) |

Both live under `$DSH_HOME` (default `~/.dsh`), survive restarts, and are removed with the
plugin without leftover state elsewhere.

## Development

```sh
pnpm build        # tsc declarations + client bundle (shared tsdown preset)
pnpm typecheck    # build + test programs
pnpm test         # vitest (pure config-model tests)
```

The host half is a vendored artifact: keep it hand-written, never rebuild it from TS, and
re-apply the documented patches when pulling upstream (see [VENDOR.md](VENDOR.md)).

## License

MIT. Upstream work Copyright (c) 2026 MeteorNOX; this repository's integration additions
(settings section, enabled switch, bidirectional sync) follow the repository license
Apache-2.0 for the added files. See `LICENSE` for the upstream terms.