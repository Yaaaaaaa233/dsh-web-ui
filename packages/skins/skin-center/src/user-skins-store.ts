/**
 * Host-side persistence for user-defined skins: each wallpaper is stored as a
 * standalone binary file (like a skin's bundled art asset), while the skin
 * metadata and the active skin id live in one small JSON ledger under the
 * active profile. Both are stored on disk under the profile's data dir, so
 * they survive restarts and are independent of the browser origin/port.
 *
 * Layout under `<profileDir>/skin-center-user-skins/`:
 *   user-skins.json         metadata ledger (skins + active id)
 *   wallpapers/<id>.<ext>   one binary wallpaper per skin
 *
 * Writes are atomic (temp file + rename) so a crash can never leave a
 * half-written ledger or wallpaper.
 */

import {
  mkdirSync,
  readFileSync,
  renameSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join as joinPath } from 'node:path'
import { resolvePaths } from './skin-switch.ts'

/** User-skin metadata persisted on disk (no wallpaper bytes — separate file). */
export interface UserSkinMeta {
  id: string
  name: string
  fit: 'cover' | 'contain' | 'repeat' | 'stretch'
  fontFamily: 'default' | 'sans' | 'serif' | 'mono'
  fontSize: number
  brand: string
  text: string
  createdAt: number
  /** Stored wallpaper file extension (webp | jpeg | png | gif), '' when none. */
  ext: string
}

/** The on-disk ledger document. */
export interface UserSkinsDoc {
  active: string | null
  skins: UserSkinMeta[]
}

/** Ledger directory name under the active profile dir. */
const DATA_DIR_NAME = 'skin-center-user-skins'

const ID_RE = /^[a-z0-9-]+$/

const MIME_EXT: Record<string, string> = {
  'image/webp': 'webp',
  'image/jpeg': 'jpeg',
  'image/png': 'png',
  'image/gif': 'gif',
}

function dataDir(): string {
  const paths = resolvePaths()
  return joinPath(dirname(paths.patchPath), DATA_DIR_NAME)
}

function ledgerFile(): string {
  return joinPath(dataDir(), 'user-skins.json')
}

function wallpapersDir(): string {
  return joinPath(dataDir(), 'wallpapers')
}

function wallpaperFile(id: string, ext: string): string {
  return joinPath(wallpapersDir(), `${id}.${ext}`)
}

/** Safely build the wallpaper file path for an id already matched to a skin. */
export function wallpaperFilePathFor(id: string): string | null {
  if (!ID_RE.test(id)) return null
  const skin = readDoc().skins.find(s => s.id === id)
  if (skin === undefined || skin.ext === '') return null
  const path = wallpaperFile(id, skin.ext)
  return statSync(path, { throwIfNoEntry: false }) ? path : null
}

/** Parse the media type out of a data URL (e.g. "image/webp;base64,..."). */
function extOfDataUrl(dataUrl: string): string | null {
  const match = /^data:([a-z0-9/+-]+);base64,/.exec(dataUrl)
  if (match === null) return null
  const ext = MIME_EXT[match[1].toLowerCase()]
  return ext ?? null
}

function base64OfDataUrl(dataUrl: string): string {
  const comma = dataUrl.indexOf(';base64,')
  return comma === -1 ? '' : dataUrl.slice(comma + 8)
}

function readDoc(): UserSkinsDoc {
  try {
    const raw = readFileSync(ledgerFile(), 'utf8')
    const doc = JSON.parse(raw) as Partial<UserSkinsDoc>
    if (Array.isArray(doc?.skins)) {
      return {
        active: typeof doc.active === 'string' && doc.active !== '' ? doc.active : null,
        skins: doc.skins as UserSkinMeta[],
      }
    }
  } catch {
    // Missing or corrupt ledger: start fresh (never throw on read).
  }
  return { active: null, skins: [] }
}

/** Atomic write: sibling temp file then rename (never a half-written ledger). */
function writeDoc(doc: UserSkinsDoc): void {
  const dir = dataDir()
  mkdirSync(dir, { recursive: true })
  const tmp = joinPath(dir, `user-skins.json.tmp-${process.pid}`)
  writeFileSync(tmp, JSON.stringify(doc, null, 2))
  renameSync(tmp, ledgerFile())
}

/** All user-skin metadata + the active id (for reading on boot). */
export function listUserSkins(): UserSkinsDoc {
  return readDoc()
}

/**
 * Insert or update a skin. When `wallpaperData` (a base64 data URL) is given,
 * the wallpaper binary is (re)written and the metadata extension updated;
 * otherwise an existing wallpaper file is kept (metadata ext preserved).
 * @throws on an unsupported id or wallpaper format.
 */
export function saveUserSkin(input: UserSkinMeta, wallpaperData?: string): UserSkinMeta {
  if (!ID_RE.test(input.id)) throw new Error('invalid-skin-id')
  const doc = readDoc()
  let ext = ''
  if (typeof wallpaperData === 'string' && wallpaperData !== '') {
    const nextExt = extOfDataUrl(wallpaperData)
    if (nextExt === null) throw new Error('unsupported-wallpaper-format')
    mkdirSync(wallpapersDir(), { recursive: true })
    const bytes = Buffer.from(base64OfDataUrl(wallpaperData), 'base64')
    const final = wallpaperFile(input.id, nextExt)
    const tmp = final + `.tmp-${process.pid}`
    writeFileSync(tmp, bytes)
    renameSync(tmp, final)
    // Drop a stale old-extension file if the format changed.
    const existing = doc.skins.find(s => s.id === input.id)
    if (existing?.ext !== undefined && existing.ext !== '' && existing.ext !== nextExt) {
      try { unlinkSync(wallpaperFile(input.id, existing.ext)) } catch { /* best-effort */ }
    }
    ext = nextExt
  } else if (wallpaperData === '') {
    // Explicit clear: remove any stored wallpaper file.
    const existing = doc.skins.find(s => s.id === input.id)
    if (existing?.ext !== undefined && existing.ext !== '') {
      try { unlinkSync(wallpaperFile(input.id, existing.ext)) } catch { /* best-effort */ }
    }
    ext = ''
  } else {
    const existing = doc.skins.find(s => s.id === input.id)
    ext = existing?.ext ?? ''
  }
  const record: UserSkinMeta = {
    id: input.id,
    name: input.name,
    fit: input.fit,
    fontFamily: input.fontFamily,
    fontSize: input.fontSize,
    brand: input.brand,
    text: input.text,
    createdAt: input.createdAt,
    ext,
  }
  const index = doc.skins.findIndex(s => s.id === input.id)
  if (index === -1) doc.skins.push(record)
  else doc.skins[index] = record
  writeDoc(doc)
  return record
}

/** Remove a skin and its wallpaper file; clears active when it was active. */
export function deleteUserSkin(id: string): void {
  if (!ID_RE.test(id)) throw new Error('invalid-skin-id')
  const doc = readDoc()
  const index = doc.skins.findIndex(s => s.id === id)
  if (index === -1) return
  const [removed] = doc.skins.splice(index, 1)
  if (removed.ext !== '') {
    try { unlinkSync(wallpaperFile(id, removed.ext)) } catch { /* best-effort */ }
  }
  if (doc.active === id) doc.active = null
  writeDoc(doc)
}

/** Persist which user skin is active (null clears). */
export function setActiveUserSkin(id: string | null): void {
  const doc = readDoc()
  const next = id !== null && ID_RE.test(id) && doc.skins.some(s => s.id === id) ? id : null
  doc.active = next
  writeDoc(doc)
}
