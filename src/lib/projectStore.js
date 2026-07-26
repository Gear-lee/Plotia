import { getDB, generateId } from './db'

export async function createProject(title = 'Untitled Project') {
  const db = await getDB()
  const now = new Date().toISOString()

  const project = {
    id: generateId(),
    title,
    title_screen_asset_id: null,
    title_cover_type: 'text',
    title_cover_content: '',
    developer_name_type: 'text',
    developer_name: '',
    developer_name_asset_id: null,
    about_game: '',
    font_choice: 'default',
    walkthrough_hints_enabled: false,
    created_at: now,
    updated_at: now,
  }

  await db.put('projects', project)
  return project
}

export async function getAllProjects() {
  const db = await getDB()
  const all = await db.getAll('projects')
  return all.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
}

export async function getProject(id) {
  const db = await getDB()
  return db.get('projects', id)
}

export async function updateProject(id, updates) {
  const db = await getDB()
  const existing = await db.get('projects', id)
  if (!existing) return null

  const updated = { ...existing, ...updates, updated_at: new Date().toISOString() }
  await db.put('projects', updated)
  return updated
}

export async function deleteProject(projectId) {
  const db = await getDB()

  // Hapus semua Page milik project ini, sekalian sprite & choice yang nempel di tiap page
  const pages = await db.getAllFromIndex('pages', 'project_id', projectId)
  for (const page of pages) {
    const sprites = await db.getAllFromIndex('page_sprites', 'page_id', page.id)
    for (const sprite of sprites) {
      await db.delete('page_sprites', sprite.id)
    }

    const choices = await db.getAllFromIndex('page_choices', 'page_id', page.id)
    for (const choice of choices) {
      await db.delete('page_choices', choice.id)
    }

    await db.delete('pages', page.id)
  }

  // Hapus semua Character milik project ini, sekalian affinity yang nempel
  const characters = await db.getAllFromIndex('characters', 'project_id', projectId)
  for (const character of characters) {
    const affinities = await db.getAllFromIndex('affinities', 'character_id', character.id)
    for (const affinity of affinities) {
      await db.delete('affinities', affinity.id)
    }
    await db.delete('characters', character.id)
  }

  // Hapus semua Asset (gambar) milik project ini
  const assets = await db.getAllFromIndex('assets', 'project_id', projectId)
  for (const asset of assets) {
    await db.delete('assets', asset.id)
  }

  // Terakhir, hapus project-nya sendiri
  await db.delete('projects', projectId)
}
