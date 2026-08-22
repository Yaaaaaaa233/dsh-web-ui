# Vendoring record

## Upstream

- Repository: https://github.com/MeteorNOX/DeepSeek-Balance-Whale-Widget
- License: MIT, Copyright (c) 2026 MeteorNOX (see `LICENSE`)
- Vendored version: 0.2.8 (upstream `package.json`)
- Vendored commit: `d652502fa1f7601e89376bdf998db9285814d514`
- Vendored at: 2026-08-22 (this fork checkout)

Kept intact from upstream: `lib/index.js` (base), `assets/`, `cordis.patch.yml`,
`whale-widget-prompt.md` (maintenance spec), `LICENSE`. The upstream `README.md` was
replaced by this fork's bilingual README pair (the upstream one used emoji, banned by this
repo's rules); provenance stays here.

## Fork additions relative to upstream

1. `lib/index.js` — three patches on the vendored host:
   - `enabled` master switch persisted in `~/.dsh/.dshw-size.json`; off hides the widget
     and suspends balance/per-turn polling (`refresh`/`pollLastTurn` no-op guards); the
     burger menu gained an enable row.
   - Config re-application: the boot apply logic was extracted into a change-guarded
     `applyConfig(d)`; a `window` `dshw-config-changed` listener re-applies the snapshot
     whenever the settings card writes.
   - `saveConfig()` now includes `enabled` and broadcasts the `dshw-config-changed` event
     after every menu write.
2. `src/client/` — new browser half (this repo's own code):
   - registers the first-level `settings.section` id `usage-display`, order 130
     (the retired `dsh-pet` slot), label `用量显示` / `Usage Display`;
   - renders a card that fully mirrors the burger menu and reads/writes the same
     `/dsh-whale/size.json` document (bidirectional sync via the window event).
   Built by tsdown (shared preset) into `lib/client.js`; the host is never rebuilt.
3. `package.json` — exports `./client`, `dsh.client` platform config, build/test scripts,
   dev dependencies.
4. Docs — this `VENDOR.md`, bilingual `README.{md,zh.md}` + `README.i18n.yaml`,
   package-level `AGENTS.md`.

## How to update

1. Pull the upstream at a pinned commit (`git clone` + checkout the hash above or newer).
2. Re-apply the `lib/index.js` patches (enabled switch, `applyConfig` extraction, event
   broadcast) on the new base; the master-switch and sync behavior must be preserved.
3. Verify the config document keys and the `/dsh-whale/*` routes did not change; if they
   did, update `src/client/model.ts` and the card accordingly.
4. Keep `package.json` version in sync with the upstream version it tracks.
5. Re-record the README pair (`pnpm docs:write-pair dsh-whale-widget`), then run
   `pnpm typecheck && pnpm test` in this package.