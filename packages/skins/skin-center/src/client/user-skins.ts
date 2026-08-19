/**
 * User-defined skins for the skin center: a locally-created skin (wallpaper +
 * font family/size + accent & text colors) that shows in the skin list beside
 * the built-in presets and can be applied or deleted by the user.
 *
 * Persistence is host-side: wallpapers are stored as binary files and the skin
 * metadata + active id in a JSON ledger under the profile, so they survive
 * restarts and do not depend on the browser origin/port (unlike localStorage).
 * The browser half loads the list on boot and writes changes through the
 * /api/skin-center/user-skins routes.
 *
 * Applying injects a stylesheet scoped to `body[data-dsh-user-skin]` that makes
 * the shell panels translucent so the chosen wallpaper shows behind them — the
 * same layering the backdrop skins use.
 */

/** How the wallpaper image is fitted onto the page backdrop. */
export type WallpaperFit = 'cover' | 'contain' | 'repeat' | 'stretch'

/** A single user-created skin. `wallpaper` is a base64 data URL while being
 *  edited, and a same-origin server URL once saved to the host. */
export interface UserSkin {
  id: string
  name: string
  /** Wallpaper source: data URL (just picked / in the editor) or a server URL
   *  (after saving). Empty means no wallpaper. */
  wallpaper: string
  fit: WallpaperFit
  fontFamily: 'default' | 'sans' | 'serif' | 'mono'
  fontSize: number
  brand: string
  text: string
  createdAt: number
}

const API = '/api/skin-center'
const STYLE_TAG_ID = 'user-skin-style'

/** The face the skin-center card injects for the user-skin section. */
export interface UserSkinsHandle {
  skins(): UserSkin[]
  activeId(): string | null
  subscribe(listener: () => void): () => void
  newSkin(): UserSkin
  /** Persist (insert or update) a skin; resolves true on success. */
  save(skin: UserSkin): Promise<boolean>
  /** Delete a skin (also clears it if it was active). */
  remove(id: string): Promise<void>
  /** Set the active user skin (null clears); resolves after persisting. */
  apply(id: string | null): Promise<void>
  /** Tear down any injected styling. */
  dispose(): void
}

const FONT_PRESETS: Record<UserSkin['fontFamily'], string> = {
  default: '',
  sans: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'PingFang SC', 'Microsoft YaHei', sans-serif",
  serif: "Georgia, 'Times New Roman', 'Songti SC', serif",
  mono: "ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
}

/** Own the user-skin ledger client-side; loads from the host on construction. */
export class UserSkinController implements UserSkinsHandle {
  private list: UserSkin[] = []
  private activeIdValue = ''
  private readonly listeners = new Set<() => void>()
  private styleTag: HTMLStyleElement | null = null

  constructor() {
    void this.load()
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

  async save(skin: UserSkin): Promise<boolean> {
    // Decide what to send for the wallpaper: an empty string clears it, a data
    // URL replaces it, and an unchanged server URL keeps the stored file.
    let wallpaperData: string | undefined
    if (skin.wallpaper === '') wallpaperData = ''
    else if (skin.wallpaper.startsWith('data:')) wallpaperData = skin.wallpaper
    try {
      const res = await fetch(`${API}/user-skins/save`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          skin: {
            id: skin.id,
            name: skin.name,
            fit: skin.fit,
            fontFamily: skin.fontFamily,
            fontSize: skin.fontSize,
            brand: skin.brand,
            text: skin.text,
            createdAt: skin.createdAt,
          },
          wallpaperData,
        }),
      })
      const payload = await res.json().catch(() => null) as { ok?: boolean; skin?: UserSkin } | null
      if (!res.ok || payload?.ok !== true || payload.skin === undefined) return false
      const saved = payload.skin
      const index = this.list.findIndex(s => s.id === saved.id)
      const next = this.list.slice()
      if (index === -1) next.push(saved)
      else next[index] = saved
      this.list = next
      if (this.activeIdValue === saved.id) this.applyStyle(saved)
      this.publish()
      return true
    } catch {
      return false
    }
  }

  async remove(id: string): Promise<void> {
    try {
      await fetch(`${API}/user-skins/delete`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id }),
      })
    } catch { /* ignore */ }
    this.list = this.list.filter(s => s.id !== id)
    if (this.activeIdValue === id) {
      this.activeIdValue = ''
      this.applyStyle(null)
    }
    this.publish()
  }

  async apply(id: string | null): Promise<void> {
    this.activeIdValue = id ?? ''
    try {
      await fetch(`${API}/user-skins/active`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: this.activeIdValue === '' ? null : this.activeIdValue }),
      })
    } catch { /* ignore */ }
    this.applyStyle(this.find(this.activeIdValue))
    this.publish()
  }

  /** Load the persisted ledger and re-apply the active skin (boot). */
  private async load(): Promise<void> {
    try {
      const res = await fetch(`${API}/user-skins`, { cache: 'no-store' })
      const payload = await res.json().catch(() => null) as { ok?: boolean; active?: string | null; skins?: UserSkin[] } | null
      if (payload?.ok === true && Array.isArray(payload.skins)) {
        this.list = payload.skins
        this.activeIdValue = typeof payload.active === 'string' ? payload.active : ''
        this.applyStyle(this.find(this.activeIdValue))
        this.publish()
      }
    } catch { /* keep defaults */ }
  }

  dispose(): void { this.applyStyle(null) }

  private find(id: string): UserSkin | undefined {
    return this.list.find(s => s.id === id)
  }

  /**
   * Inject (or update) the stylesheet that renders the user skin. A passed-in
   * null or an emptied active id tears the look down. Any inline backdrop the
   * active preset painted on body is dropped so the user wallpaper (the
   * stylesheet's url) is not overridden by the preset's CSSOM inline art.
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

  private buildCss(skin: UserSkin): string {
    const fit = this.fitCss(skin.fit)
    const font = FONT_PRESETS[skin.fontFamily]
    const size = skin.fontSize > 0 ? skin.fontSize + 'px' : ''
    const brandHover = this.shadeDark(skin.brand, 0.18)
    const brandDim = this.shadeLight(skin.brand, 0.78)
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

  private shadeDark(hex: string, ratio: number): string {
    const n = parseInt(hex.slice(1), 16)
    const r = Math.round(((n >> 16) & 255) * (1 - ratio))
    const g = Math.round(((n >> 8) & 255) * (1 - ratio))
    const b = Math.round((n & 255) * (1 - ratio))
    return '#' + [r, g, b].map(c => c.toString(16).padStart(2, '0')).join('')
  }

  private shadeLight(hex: string, ratio: number): string {
    const n = parseInt(hex.slice(1), 16)
    const r = Math.round(((n >> 16) & 255) + (255 - ((n >> 16) & 255)) * ratio)
    const g = Math.round(((n >> 8) & 255) + (255 - ((n >> 8) & 255)) * ratio)
    const b = Math.round((n & 255) + (255 - (n & 255)) * ratio)
    return '#' + [r, g, b].map(c => c.toString(16).padStart(2, '0')).join('')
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
