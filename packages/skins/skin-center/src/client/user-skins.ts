/**
 * User-defined skins for the skin center: a locally-created skin (wallpaper +
 * font family/size + accent & text colors) that shows in the skin list beside
 * the built-in presets and can be applied or deleted by the user. Persisted in
 * localStorage (device-local only, never sent anywhere).
 *
 * Applying injects a stylesheet scoped to `body[data-dsh-user-skin]` that makes
 * the shell panels translucent so the chosen wallpaper shows behind them — the
 * same layering the backdrop skins (blue-fantasy / whale-song) use, which a
 * plain body background cannot achieve on the official default look.
 */

/** How the wallpaper image is fitted onto the page backdrop. */
export type WallpaperFit = 'cover' | 'contain' | 'repeat' | 'stretch'

/** A single user-created skin. */
export interface UserSkin {
  id: string
  name: string
  /** Base64 data URL of the wallpaper; empty means a default gradient. */
  wallpaper: string
  fit: WallpaperFit
  /** Global font family preset; 'default' leaves the theme font untouched. */
  fontFamily: 'default' | 'sans' | 'serif' | 'mono'
  /** Base font size in px (0 = leave the theme size untouched). */
  fontSize: number
  /** Accent (brand) color, #rrggbb. */
  brand: string
  /** Primary text color, #rrggbb; empty keeps the theme default. */
  text: string
  createdAt: number
}

const STORE_KEY = 'dsh.skin.userSkins.v1'
const ACTIVE_KEY = 'dsh.skin.activeUserSkin.v1'
const STYLE_TAG_ID = 'user-skin-style'

/** The face the skin-center card injects for the user-skin section. */
export interface UserSkinsHandle {
  /** All user skins (stable reference for useSyncExternalStore). */
  skins(): UserSkin[]
  /** Id of the active user skin, or null when none is applied. */
  activeId(): string | null
  subscribe(listener: () => void): () => void
  /** Build a fresh, unsaved skin ready for the editor. */
  newSkin(): UserSkin
  /** Insert or update a skin. */
  save(skin: UserSkin): void
  /** Remove a skin (also clears it if it was active). */
  remove(id: string): void
  /** Apply a user skin (null clears it). */
  apply(id: string | null): void
  /** Tear down any injected styling. */
  dispose(): void
}

const FONT_PRESETS: Record<UserSkin['fontFamily'], string> = {
  default: '',
  sans: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'PingFang SC', 'Microsoft YaHei', sans-serif",
  serif: "Georgia, 'Times New Roman', 'Songti SC', serif",
  mono: "ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
}

/** Own the user-skin ledger: load it, keep it immutable, re-apply the active
 *  skin on construction (boot). */
export class UserSkinController implements UserSkinsHandle {
  private list: UserSkin[] = []
  private activeIdValue = ''
  private readonly listeners = new Set<() => void>()
  private styleTag: HTMLStyleElement | null = null

  constructor() {
    this.list = this.readList()
    this.activeIdValue = this.readActive()
    this.applyStyle(this.find(this.activeIdValue))
  }

  skins(): UserSkin[] { return this.list }

  activeId(): string | null { return this.activeIdValue === '' ? null : this.activeIdValue }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }

  newSkin(): UserSkin {
    return {
      id: 'user-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      name: '自定义皮肤 ' + (this.list.length + 1),
      wallpaper: '',
      fit: 'cover',
      fontFamily: 'default',
      fontSize: 0,
      brand: '#4a5fa8',
      text: '',
      createdAt: Date.now(),
    }
  }

  save(skin: UserSkin): void {
    const idx = this.list.findIndex(s => s.id === skin.id)
    const next = this.list.slice()
    if (idx === -1) next.push(skin)
    else next[idx] = skin
    this.list = next
    this.persistList()
    if (this.activeIdValue === skin.id) this.applyStyle(skin)
    this.publish()
  }

  remove(id: string): void {
    this.list = this.list.filter(s => s.id !== id)
    this.persistList()
    if (this.activeIdValue === id) {
      this.activeIdValue = ''
      try { localStorage.removeItem(ACTIVE_KEY) } catch { /* best-effort */ }
      this.applyStyle(null)
    }
    this.publish()
  }

  apply(id: string | null): void {
    this.activeIdValue = id ?? ''
    try {
      if (this.activeIdValue === '') localStorage.removeItem(ACTIVE_KEY)
      else localStorage.setItem(ACTIVE_KEY, this.activeIdValue)
    } catch { /* best-effort */ }
    this.applyStyle(this.find(this.activeIdValue))
    this.publish()
  }

  dispose(): void { this.applyStyle(null) }

  private find(id: string): UserSkin | undefined {
    return this.list.find(s => s.id === id)
  }

  private readList(): UserSkin[] {
    try {
      const raw = localStorage.getItem(STORE_KEY)
      if (raw === null) return []
      const parsed = JSON.parse(raw) as unknown
      return Array.isArray(parsed) ? parsed as UserSkin[] : []
    } catch {
      return []
    }
  }

  private readActive(): string {
    try { return localStorage.getItem(ACTIVE_KEY) ?? '' } catch { return '' }
  }

  private persistList(): void {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(this.list)) } catch { /* best-effort */ }
  }

  /**
   * Inject (or update) the stylesheet that renders the user skin. A passed-in
   * null or an emptied active id tears the look down. Before writing, any
   * inline backdrop the active preset painted on body is dropped so the user
   * wallpaper (stylesheet) is not overridden by the preset's CSSOM inline art.
   */
  private applyStyle(skin: UserSkin | null | undefined): void {
    if (skin == null) {
      this.teardownStyle()
      return
    }
    for (const prop of ['background-image', 'background-size', 'background-repeat', 'background-position', 'background-attachment']) {
      document.body.style.removeProperty(prop)
    }
    document.body.dataset.dshUserSkin = ''
    if (this.styleTag === null) {
      const tag = document.createElement('style')
      tag.dataset.plugin = '@linxin666/dsh-client-ui-skin-center'
      tag.dataset.pluginCss = STYLE_TAG_ID
      document.head.appendChild(tag)
      this.styleTag = tag
    }
    this.styleTag.textContent = this.buildCss(skin)
  }

  private teardownStyle(): void {
    delete document.body.dataset.dshUserSkin
    if (this.styleTag !== null) {
      this.styleTag.remove()
      this.styleTag = null
    }
  }

  /** Darken a #rrggbb color toward black by ratio (0..1). */
  private shadeDark(hex: string, ratio: number): string {
    const n = parseInt(hex.slice(1), 16)
    const r = Math.round(((n >> 16) & 255) * (1 - ratio))
    const g = Math.round(((n >> 8) & 255) * (1 - ratio))
    const b = Math.round((n & 255) * (1 - ratio))
    return '#' + [r, g, b].map(c => c.toString(16).padStart(2, '0')).join('')
  }

  /** Lighten a #rrggbb color toward white by ratio (0..1). */
  private shadeLight(hex: string, ratio: number): string {
    const n = parseInt(hex.slice(1), 16)
    const r = Math.round(((n >> 16) & 255) + (255 - ((n >> 16) & 255)) * ratio)
    const g = Math.round(((n >> 8) & 255) + (255 - ((n >> 8) & 255)) * ratio)
    const b = Math.round((n & 255) + (255 - (n & 255)) * ratio)
    return '#' + [r, g, b].map(c => c.toString(16).padStart(2, '0')).join('')
  }

  private buildCss(skin: UserSkin): string {
    const fit = this.fitCss(skin.fit)
    const font = FONT_PRESETS[skin.fontFamily]
    const size = skin.fontSize > 0 ? skin.fontSize + 'px' : ''
    const brandHover = this.shadeDark(skin.brand, 0.18)
    const brandDim = this.shadeLight(skin.brand, 0.78)
    // A constant dark veil keeps the wallpaper readable. Kept as a plain
    // rgba literal (no calc/var arithmetic) and the data URL is quoted, so
    // the background-image declaration always parses — an invalid one would
    // drop the whole image and leave only the background-color.
    const veil = 'linear-gradient(rgba(10, 14, 30, 0.16) 0%, rgba(10, 14, 30, 0.16) 100%)'
    const bgImage = skin.wallpaper !== ''
      ? veil + ', url("' + skin.wallpaper + '")'
      : 'linear-gradient(160deg, #eef1f9 0%, #dfe6f5 55%, #c9d5f0 100%)'
    let out = 'body[data-dsh-user-skin]{'
    if (font !== '') out += 'font-family:' + font + ';'
    if (size !== '') out += 'font-size:' + size + ';'
    out += '--dsw-alias-brand-primary:' + skin.brand + ';'
    out += '--dsw-alias-button-primary-fill:' + skin.brand + ';'
    out += '--dsw-alias-button-primary-hover:' + brandHover + ';'
    out += '--dsw-alias-button-primary-dimmed:' + brandDim + ';'
    if (skin.text !== '') out += '--dsw-alias-label-primary:' + skin.text + ';'
    out += '--dsw-alias-bg-base:rgba(244,246,252,0.45);'
    out += '--dsw-alias-bg-layer-1:rgba(248,250,254,0.5);'
    out += '--dsw-alias-bg-layer-2:rgba(238,242,250,0.55);'
    out += '--dsw-alias-bg-layer-3:rgba(226,232,248,0.62);'
    out += '--dsw-alias-bg-overlay:rgba(245,247,253,0.82);'
    out += '--dsw-alias-bg-multi-select:rgba(214,224,252,0.7);'
    out += '--dsw-alias-bg-skeleton:rgba(15,23,42,0.05);'
    out += '--dsw-specific-sidebar-fill:rgba(245,247,253,0.5);'
    out += '--dsw-specific-selector:rgba(230,236,250,0.75);'
    out += '--dsw-specific-menu:rgba(250,251,254,0.88);'
    out += '--dsw-alias-border-l1:rgba(28,42,99,0.12);'
    out += '--dsw-alias-border-l2:rgba(28,42,99,0.18);'
    out += '--dsw-alias-border-l3:rgba(28,42,99,0.26);'
    out += 'background-image:' + bgImage + ';'
    out += 'background-size:' + fit.size + ';'
    out += 'background-repeat:' + fit.repeat + ';'
    out += 'background-position:' + fit.position + ';'
    out += 'background-attachment:fixed;'
    out += 'background-color:#cfd6ea;}'
    out += 'body[data-dsh-user-skin][data-ds-dark-theme]{'
    out += '--dsw-alias-bg-base:rgba(14,18,32,0.42);'
    out += '--dsw-alias-bg-layer-1:rgba(20,26,44,0.52);'
    out += '--dsw-alias-bg-layer-2:rgba(26,33,54,0.58);'
    out += '--dsw-alias-bg-layer-3:rgba(34,42,68,0.64);'
    out += '--dsw-alias-bg-overlay:rgba(20,26,44,0.84);'
    out += '--dsw-alias-bg-multi-select:rgba(44,60,110,0.75);'
    out += '--dsw-specific-sidebar-fill:rgba(22,28,46,0.55);'
    out += '--dsw-specific-selector:rgba(30,38,64,0.78);'
    out += '--dsw-specific-menu:rgba(24,31,52,0.88);'
    out += '--dsw-alias-border-l1:rgba(160,180,230,0.14);'
    out += '--dsw-alias-border-l2:rgba(160,180,230,0.2);'
    out += '--dsw-alias-border-l3:rgba(160,180,230,0.3);'
    out += '}'
    out += 'body[data-dsh-user-skin] [id=root]{background:transparent;}'
    return out
  }

  private fitCss(fit: WallpaperFit): { size: string; repeat: string; position: string } {
    switch (fit) {
      case 'contain': return { size: 'contain', repeat: 'no-repeat', position: 'center' }
      case 'repeat': return { size: 'auto', repeat: 'repeat', position: 'left top' }
      case 'stretch': return { size: '100% 100%', repeat: 'no-repeat', position: 'center' }
      case 'cover':
      default: return { size: 'cover', repeat: 'no-repeat', position: 'center' }
    }
  }

  private publish(): void {
    for (const listener of this.listeners) listener()
  }
}
