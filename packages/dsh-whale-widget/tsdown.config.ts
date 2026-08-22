import { clientBundle } from '../../shared/tsdown.client.ts'

/**
 * dsh-whale-widget vendors a hand-written host half (lib/index.js — the
 * upstream artifact with no TS source). The shared preset would also emit an
 * empty node library for the absent host sources; filter it out so the
 * vendored host stays untouched and only the browser client bundle is built.
 */
const base = clientBundle('dsh-whale-widget', [], {
  libExternal: [
    '@deepseek-ai/dsh-client-locale',
    '@deepseek-ai/dsh-client-runtime',
    '@deepseek-ai/dsh-client-ui-settings',
    '@deepseek-ai/dsh-client-ui-slots',
  ],
})

export default (inlineConfig: { env?: Record<string, string | undefined> }) =>
  base(inlineConfig).filter((config) => config.name?.endsWith('/client'))