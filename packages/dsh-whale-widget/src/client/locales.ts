/**
 * dsh-whale-widget locale dictionaries (zh/en). zh is the key source; en
 * mirrors it one-to-one.
 * @module dsh-whale-widget/client/locales
 */

/** Dictionary namespace this package registers. */
export const NS = 'whale-widget'

/** Chinese copy. */
export const zh = {
  title: '用量显示',
  description: '管理右下角的 DeepSeek 余额鲸鱼挂件：余额、今日已用与每轮对话消耗。',
  enabled: '启用鲸鱼挂件',
  enabledHint: '关闭后隐藏挂件并暂停余额轮询，可在设置里重新启用。',
  scale: '大小',
  scaleHint: '挂件缩放倍数，范围 0.6–2.5；右侧数字 1–20 为等效档位。',
  sound: '音效',
  soundHint: '按压/松手音效组，音频缺失时静默降级。',
  soundDuck: '小黄鸭',
  soundFx1: '音效1',
  volume: '音量',
  volumeHint: '0 为静音，静音时不再播放按压/松手音效。',
  usage: '用量模式',
  usageHint: '小鲸鱼记账免令牌（用余额差值记账）；实时·令牌需配置 DEEPSEEK_PLATFORM_TOKEN，按峰谷定价换算。',
  usageLedger: '小鲸鱼记账（推荐）',
  usageToken: '实时·令牌',
  peak: '峰谷文案',
  peakHint: '高峰时段为每日 9:00–12:00 与 14:00–18:00（北京时间）。',
  peakDefault: '默认',
  peakLiangwen: '梁文峰谷',
  peakQiangqiang: '!?强强?!',
  bubble: '思考气泡',
  bubbleHint: '余额变化时弹出气泡动画；关闭后气泡不再弹出。',
  turnCost: '每轮消耗提示',
  turnCostHint: '每轮对话结束后显示本轮消耗金额；显示期间余额变动不弹普通气泡。',
  autoClose: '自动关闭',
  autoCloseHint: '消耗提示自动关闭的秒数，填 0 表示不自动关闭（需手动点击）。',
  seconds: '秒',
  scrollGap: '避让滚动条',
  scrollGapHint: '开启后挂件右侧按设定像素避开滚动条；关闭则贴边（盖住滚动条）。',
  width: '宽度',
  px: 'px',
  syncNote: '这里的改动与挂件自身的汉堡菜单双向同步，即时生效。',
  loading: '正在读取挂件配置…',
  loadFailed: '读取挂件配置失败，请刷新设置页重试。',
} as const

/** English copy (full key parity). */
export const en: Record<keyof typeof zh, string> = {
  title: 'Usage Display',
  description: 'Manage the DeepSeek balance whale in the bottom-right corner: balance, today usage, and per-turn cost.',
  enabled: 'Enable whale widget',
  enabledHint: 'Hides the widget and suspends balance polling; re-enable any time from here.',
  scale: 'Size',
  scaleHint: 'Widget scale factor, 0.6–2.5; the number on the right is the equivalent 1–20 step.',
  sound: 'Sound',
  soundHint: 'Press/release sound set; degrades silently when the audio is missing.',
  soundDuck: 'Rubber duck',
  soundFx1: 'FX 1',
  volume: 'Volume',
  volumeHint: '0 mutes; press/release sounds stop playing entirely.',
  usage: 'Usage mode',
  usageHint: 'Ledger mode needs no token (diff-based accounting); live-token mode needs DEEPSEEK_PLATFORM_TOKEN and converts via peak/off-peak pricing.',
  usageLedger: 'Ledger (recommended)',
  usageToken: 'Live token',
  peak: 'Peak copy',
  peakHint: 'Peak hours are 9:00–12:00 and 14:00–18:00 Beijing time.',
  peakDefault: 'Default',
  peakLiangwen: 'Liang peak',
  peakQiangqiang: '!?Peak?!',
  bubble: 'Thought bubble',
  bubbleHint: 'Pops a bubble when the balance changes; off stops all bubbles.',
  turnCost: 'Per-turn cost',
  turnCostHint: 'Shows this turn cost after each turn; while it is visible, balance changes do not pop ordinary bubbles.',
  autoClose: 'Auto close',
  autoCloseHint: 'Seconds until the cost bubble auto-closes; 0 keeps it until clicked.',
  seconds: 's',
  scrollGap: 'Scrollbar clearance',
  scrollGapHint: 'Keeps the widget offset from the scrollbar by the set pixels; off hugs the edge.',
  width: 'Width',
  px: 'px',
  syncNote: 'Changes here sync both ways with the widget burger menu, instantly.',
  loading: 'Loading widget config…',
  loadFailed: 'Failed to load the widget config; refresh the settings page to retry.',
}

/** Dictionary key union (the LocaleNamespaceMap entry). */
export type WhaleWidgetKey = keyof typeof zh