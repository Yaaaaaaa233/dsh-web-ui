# AGENTS.md — dsh-whale-widget

Vendored third-party plugin (MIT, upstream MeteorNOX). Rules specific to this package run
on top of the repo-wide and packages-level rules.

## Vendoring

- `lib/index.js` is the vendored HOST artifact: upstream code plus the three patches
  documented in [VENDOR.md](VENDOR.md). Keep the vanilla-JS widget and its embedded
  `WIDGET_JS` template hand-written; never convert it to TS or let tsdown emit it.
- The upstream npm name (`dsh-whale-widget`, unscoped) and MIT license are kept for
  attribution. Do not rename into the `@linxin666` scope.
- Update upstream by re-applying the documented patches (VENDOR.md), not by merging.

## Config contract

- The single source of truth is the `/dsh-whale/size.json` document
  (`~/.dsh/.dshw-size.json`). The widget menu and the settings card both read/write it,
  and every write broadcasts the `dshw-config-changed` window event for the other side to
  re-apply. Do not introduce a second source of truth; any new config field must land in
  `model.ts` (`normalizeConfig`/`configToPayload`) and in the host
  `readSizeConfig`/`writeSizeConfig` together.

## Build

- tsdown builds ONLY the browser client bundle (`tsdown.config.ts` filters the shared
  preset down to the `/client` artifact); `lib/index.js` is never a build output.
- New client code lives under `src/client/`; keep pure logic in `model.ts` (unit-tested,
  no DOM/SDK) and HTTP/state in `controller.ts`.