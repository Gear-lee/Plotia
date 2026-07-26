import { getDB, generateId } from './db'

export async function getPagesByProject(projectId) {
  const db = await getDB()
  const all = await db.getAllFromIndex('pages', 'project_id', projectId)
  return all.sort((a, b) => a.page_number - b.page_number)
}

export async function getPageCount(projectId) {
  const pages = await getPagesByProject(projectId)
  return pages.length
}

export async function getPageByNumber(projectId, pageNumber) {
  const pages = await getPagesByProject(projectId)
  return pages.find((p) => p.page_number === pageNumber) || null
}

export async function createPage(projectId, pageNumber) {
  const db = await getDB()
  const now = new Date().toISOString()

  const page = {
    id: generateId(),
    project_id: projectId,
    page_number: pageNumber,
    background_type: 'preset', // 'preset' atau 'upload'
    background_preset_id: null,
    background_asset_id: null,
    background_enter_effect: 'none',
    background_exit_effect: 'none',
    created_at: now,
    updated_at: now,
  }

  await db.put('pages', page)
  return page
}

export async function updatePage(id, updates) {
  const db = await getDB()
  const existing = await db.get('pages', id)
  if (!existing) return null

  const updated = { ...existing, ...updates, updated_at: new Date().toISOString() }
  await db.put('pages', updated)
  return updated
}
