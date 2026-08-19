/**
 * Host-side user-skin ledger: validates real on-disk persistence (wallpaper
 * binary + JSON ledger + active id) under an isolated throwaway HOME, so the
 * feature that must survive restarts is proven before it ships.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  deleteUserSkin,
  listUserSkins,
  saveUserSkin,
  setActiveUserSkin,
  wallpaperFilePathFor,
} from '../src/user-skins-store.ts'

describe('user-skins-store', () => {
  let home: string

  beforeAll(() => {
    home = mkdtempSync(join(tmpdir(), 'dsh-uskin-'))
    process.env.DSH_HOME = home
  })

  afterAll(() => {
    delete process.env.DSH_HOME
    rmSync(home, { recursive: true, force: true })
  })

  it('persists wallpapers and metadata, keeps files on metadata edits, and deletes cleanly', () => {
    const tinyWebp = 'data:image/webp;base64,' + Buffer.from([0, 137, 80, 78, 71]).toString('base64')

    const rec = saveUserSkin(
      { id: 'user-abc', name: 'A', fit: 'cover', fontFamily: 'sans', fontSize: 14, brand: '#4a5fa8', text: '', createdAt: 1 },
      tinyWebp,
    )
    expect(rec.ext).toBe('webp')
    const firstPath = wallpaperFilePathFor('user-abc')
    expect(firstPath).not.toBeNull()

    let doc = listUserSkins()
    expect(doc.skins).toHaveLength(1)
    expect(doc.skins[0].name).toBe('A')

    // Editing metadata without a wallpaper keeps the stored file.
    saveUserSkin({ ...rec, name: 'B' })
    expect(listUserSkins().skins[0].name).toBe('B')
    expect(wallpaperFilePathFor('user-abc')).toBe(firstPath)

    // Explicit empty wallpaper clears the file.
    saveUserSkin({ ...rec, name: 'C', text: 'x' }, '')
    expect(listUserSkins().skins[0].ext).toBe('')
    expect(wallpaperFilePathFor('user-abc')).toBeNull()

    // Second skin; active tracking.
    saveUserSkin(
      { id: 'user-2', name: '2', fit: 'contain', fontFamily: 'default', fontSize: 0, brand: '#000000', text: '', createdAt: 2 },
      'data:image/png;base64,' + Buffer.from([137, 80, 78, 71, 13]).toString('base64'),
    )
    setActiveUserSkin('user-abc')
    expect(listUserSkins().active).toBe('user-abc')

    // Deleting the active skin clears active and drops its wallpaper file.
    deleteUserSkin('user-abc')
    doc = listUserSkins()
    expect(doc.skins.map(s => s.id)).toEqual(['user-2'])
    expect(doc.active).toBeNull()
    expect(wallpaperFilePathFor('user-abc')).toBeNull()
    expect(wallpaperFilePathFor('user-2')).not.toBeNull()
  })
})
