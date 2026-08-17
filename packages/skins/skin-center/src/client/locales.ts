/**
 * Skin-center locale dictionaries. The plugin-card name, its description,
 * and every control of the in-GUI skin center is localized through the
 * standard `t` seat.
 */

/** Copy keys owned by this plugin. */
export type SkinCenterKey =
  | 'title'
  | 'cardDescription'
  | 'enabled'
  | 'enabledHint'
  | 'offNote'
  | 'intro'
  | 'official'
  | 'officialTagline'
  | 'active'
  | 'tryingOn'
  | 'tryOn'
  | 'loading'
  | 'exitTryOn'
  | 'apply'
  | 'applying'
  | 'restore'
  | 'applyFailed'
  | 'appliedUnconfirmed'
  | 'theme'
  | 'themeLight'
  | 'themeDark'
  | 'tryOnError'
  | 'backgroundOpacity'
  | 'backgroundBlurEmpty'
  | 'backgroundBlurContent'
  | 'backgroundBlurHint'
  | 'backgroundBlurInert'
  | 'backgroundHint'
  | 'backgroundHintInert'
  | 'customWallpaper'
  | 'wallpaperPick'
  | 'wallpaperRemove'
  | 'wallpaperFit'
  | 'wallpaperFitCover'
  | 'wallpaperFitContain'
  | 'wallpaperFitRepeat'
  | 'wallpaperFitStretch'
  | 'wallpaperHint'
  | 'wallpaperError'
  | 'wallpaperCompressed'
  | 'mySkins'
  | 'addSkin'
  | 'skinName'
  | 'fontFamily'
  | 'fontDefault'
  | 'fontSans'
  | 'fontSerif'
  | 'fontMono'
  | 'fontSize'
  | 'brandColor'
  | 'textColor'
  | 'save'
  | 'cancel'
  | 'edit'
  | 'delete'
  | 'applied'
  | 'userSkinTagline'
  | 'userSkinsHint'

export const en: Record<SkinCenterKey, string> = {
  title: 'Skin Center',
  cardDescription: 'Try on any installed skin live in the GUI — exit restores instantly, applying persists in one click.',
  enabled: 'Enable skin center',
  enabledHint: 'When off, try-on, apply and background controls are disabled; turn it back on to resume.',
  offNote: 'The skin center is turned off.',
  intro: 'Try on any skin live — it takes effect instantly, exit restores the current look. Apply persists it across restarts.',
  official: 'Official default',
  officialTagline: 'The stock DSH look with no skin applied.',
  active: 'Active',
  tryingOn: 'Trying on',
  tryOn: 'Try on',
  loading: 'Loading…',
  exitTryOn: 'Exit try-on',
  apply: 'Apply',
  applying: 'Applying…',
  restore: 'Restore',
  applyFailed: 'Apply failed',
  appliedUnconfirmed: 'Applied, but the change has not been confirmed — refresh the page in dev mode; packaged installs (DSH Desktop) need an app restart',
  theme: 'Theme preview',
  themeLight: 'Light',
  themeDark: 'Dark',
  tryOnError: 'Try-on failed — see console',
  backgroundOpacity: 'Background occlusion',
  backgroundBlurEmpty: 'Blur when empty',
  backgroundBlurContent: 'Blur with content',
  backgroundBlurHint: 'Applies a separate Gaussian blur to the backdrop for the empty conversation and the conversation with content; 0 disables.',
  backgroundBlurInert: 'Visible only with skins that paint a backdrop; the official default has none.',
  backgroundHint: 'Instantly veils the backdrop behind the panels — higher values obscure the art to help you focus.',
  backgroundHintInert: 'Only applies to skins that paint a backdrop (Blue Fantasy / Whale Song). Applies to the official default automatically once such a skin is active.',
  customWallpaper: 'Custom wallpaper',
  wallpaperPick: 'Choose image',
  wallpaperRemove: 'Remove wallpaper',
  wallpaperFit: 'Fit',
  wallpaperFitCover: 'Cover',
  wallpaperFitContain: 'Contain',
  wallpaperFitRepeat: 'Repeat',
  wallpaperFitStretch: 'Stretch',
  wallpaperHint: 'Set a local image as the page wallpaper. The occlusion slider above also darkens it. The image stays on this device only.',
  wallpaperError: 'Could not load that image — use a smaller PNG / JPEG / WebP file.',
  wallpaperCompressed: 'Large image auto-compressed to fit; quality is kept as high as possible.',
  mySkins: 'My skins',
  addSkin: 'Add a skin',
  skinName: 'Name',
  fontFamily: 'Font family',
  fontDefault: 'Default (follow theme)',
  fontSans: 'Sans-serif',
  fontSerif: 'Serif',
  fontMono: 'Monospace',
  fontSize: 'Base font size',
  brandColor: 'Accent color',
  textColor: 'Primary text',
  save: 'Save',
  cancel: 'Cancel',
  edit: 'Edit',
  delete: 'Delete',
  applied: 'Applied',
  userSkinTagline: 'Your custom skin — wallpaper, font and colors. Only on this device.',
  userSkinsHint: 'A custom skin shows a local wallpaper behind translucent panels. When applied it replaces the preset look; delete removes it from the list.',
}

export const zh: Record<SkinCenterKey, string> = {
  title: '皮肤中心',
  cardDescription: '在 GUI 内即时试穿任意皮肤，退出即完全还原；应用一键完成并自动刷新。',
  enabled: '启用皮肤中心',
  enabledHint: '关闭后停用试穿、应用与背景控件，重新打开即恢复。',
  offNote: '皮肤中心已关闭。',
  intro: '任意皮肤可即时试穿，退出即完全还原；「应用」一键持久化，页面自动刷新生效。',
  official: '官方默认',
  officialTagline: '还原 DSH 官方默认外观，不应用任何皮肤。',
  active: '当前激活',
  tryingOn: '试穿中',
  tryOn: '试穿',
  loading: '加载中…',
  exitTryOn: '退出试穿',
  apply: '应用',
  applying: '应用中…',
  restore: '恢复默认',
  applyFailed: '应用失败',
  appliedUnconfirmed: '已写入配置但尚未确认生效——开发模式请刷新页面；打包版（DSH Desktop）需重启应用后生效',
  theme: '主题预览',
  themeLight: '亮色',
  themeDark: '暗色',
  tryOnError: '试穿失败，详见控制台',
  backgroundOpacity: '背景遮挡',
  backgroundBlurEmpty: '空对话背景模糊',
  backgroundBlurContent: '有对话背景模糊',
  backgroundBlurHint: '对话为空与有内容时分别应用不同的背景高斯模糊强度，0 为关闭。',
  backgroundBlurInert: '仅对带背景图插画的皮肤可见；官方默认无背景图。',
  backgroundHint: '即时为面板背后的背景加遮罩——数值越高越能弱化插画，帮你集中注意力。',
  backgroundHintInert: '仅对带背景图插画的皮肤（蓝色幻想 / 鲸吟）生效；官方默认无背景图，该滑块对这些皮肤自动生效。',
  customWallpaper: '自定义壁纸',
  wallpaperPick: '选择图片',
  wallpaperRemove: '移除壁纸',
  wallpaperFit: '铺法',
  wallpaperFitCover: '填充（铺满裁切）',
  wallpaperFitContain: '完整（等比留白）',
  wallpaperFitRepeat: '平铺',
  wallpaperFitStretch: '拉伸',
  wallpaperHint: '选择本地图片作为页面壁纸；上面的背景遮挡同样会压在壁纸上。图片仅保存在本机。',
  wallpaperError: '无法加载该图片——请换一张较小的 PNG / JPEG / WebP 文件。',
  wallpaperCompressed: '大图已自动压缩到可嵌入的大小，尽可能保留画质。',
  mySkins: '我的皮肤',
  addSkin: '添加新皮肤',
  skinName: '名称',
  fontFamily: '字体',
  fontDefault: '默认（跟随主题）',
  fontSans: '无衬线',
  fontSerif: '衬线',
  fontMono: '等宽',
  fontSize: '基准字号',
  brandColor: '强调色',
  textColor: '主文字色',
  save: '保存',
  cancel: '取消',
  edit: '编辑',
  delete: '删除',
  applied: '已应用',
  userSkinTagline: '你的自定义皮肤——壁纸、字体与配色。仅保存在本机。',
  userSkinsHint: '自建皮肤会在半透明面板后显示本地壁纸；应用后替换当前外观，删除则从列表移除。',
}
