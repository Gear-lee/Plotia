import { getDB, generateId } from './db'

export async function getDialogLinesByPage(pageId) {
  const db = await getDB()
  const lines = await db.getAllFromIndex('dialog_lines', 'page_id', pageId)
  const sorted = lines.sort((a, b) => a.order_index - b.order_index)

  const withSprites = await Promise.all(
    sorted.map(async (line) => {
      const sprites = await db.getAllFromIndex('dialog_line_sprites', 'dialog_line_id', line.id)
      return { ...line, sprites: sprites.sort((a, b) => a.order_index - b.order_index) }
    })
  )

  return withSprites
}

export async function createDialogLine(pageId, orderIndex) {
  const db = await getDB()
  const now = new Date().toISOString()

  const line = {
    id: generateId(),
    page_id: pageId,
    order_index: orderIndex,
    character_name: '',
    dialog_text: '',
    created_at: now,
  }

  await db.put('dialog_lines', line)
  return { ...line, sprites: [] }
}

export async function updateDialogLine(id, updates) {
  const db = await getDB()
  const existing = await db.get('dialog_lines', id)
  if (!existing) return null

  const updated = { ...existing, ...updates }
  await db.put('dialog_lines', updated)
  return updated
}

export async function deleteDialogLine(id) {
  const db = await getDB()

  const sprites = await db.getAllFromIndex('dialog_line_sprites', 'dialog_line_id', id)
  for (const sprite of sprites) {
    await db.delete('dialog_line_sprites', sprite.id)
  }

  await db.delete('dialog_lines', id)
}

export async function createDialogLineSprite(dialogLineId, orderIndex) {
  const db = await getDB()

  const sprite = {
    id: generateId(),
    dialog_line_id: dialogLineId,
    order_index: orderIndex,
    position: 50,
    sprite_y_offset: 0,
    sprite_zoom: 100,
    sprite_mode: '',
    sprite_character_id: null,
    sprite_outfit: null,
    sprite_expression: null,
    sprite_asset_id: null,
    sprite_enter_effect: 'none',
    sprite_exit_effect: 'none',
    sprite_reaction_effect: 'none',
  }

  await db.put('dialog_line_sprites', sprite)
  return sprite
}

export async function updateDialogLineSprite(id, updates) {
  const db = await getDB()
  const existing = await db.get('dialog_line_sprites', id)
  if (!existing) return null

  const updated = { ...existing, ...updates }
  await db.put('dialog_line_sprites', updated)
  return updated
}

export async function deleteDialogLineSprite(id) {
  const db = await getDB()
  await db.delete('dialog_line_sprites', id)
}
