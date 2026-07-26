import { getDB, generateId } from './db'

export async function getCharactersByProject(projectId) {
  const db = await getDB()
  const characters = await db.getAllFromIndex('characters', 'project_id', projectId)

  // Sekalian ambil affinity tiap karakter
  const withAffinities = await Promise.all(
    characters.map(async (char) => {
      const affinities = await db.getAllFromIndex('affinities', 'character_id', char.id)
      return { ...char, affinities }
    })
  )

  return withAffinities.sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
}

export async function createCharacter(projectId, role, name) {
  const db = await getDB()
  const now = new Date().toISOString()

  const character = {
    id: generateId(),
    project_id: projectId,
    role, // 'mc' or 'sub'
    name,
    preset_id: null, // ID dari CHARACTER_PRESETS, atau null kalau pakai upload
    custom_asset_id: null, // ID dari assets store, kalau user upload sendiri
    created_at: now,
  }

  await db.put('characters', character)
  return character
}

export async function updateCharacter(id, updates) {
  const db = await getDB()
  const existing = await db.get('characters', id)
  if (!existing) return null

  const updated = { ...existing, ...updates }
  await db.put('characters', updated)
  return updated
}

export async function deleteCharacter(id) {
  const db = await getDB()

  const affinities = await db.getAllFromIndex('affinities', 'character_id', id)
  for (const affinity of affinities) {
    await db.delete('affinities', affinity.id)
  }

  await db.delete('characters', id)
}

export async function createAffinity(characterId, name) {
  const db = await getDB()

  const affinity = {
    id: generateId(),
    character_id: characterId,
    name,
    created_at: new Date().toISOString(),
  }

  await db.put('affinities', affinity)
  return affinity
}

export async function deleteAffinity(id) {
  const db = await getDB()
  await db.delete('affinities', id)
}
