import { getDB, generateId } from './db'

export async function getChoicesByPage(pageId) {
  const db = await getDB()
  const all = await db.getAllFromIndex('page_choices', 'page_id', pageId)
  return all.sort((a, b) => a.order_index - b.order_index)
}

export async function createChoice(pageId, orderIndex) {
  const db = await getDB()

  const choice = {
    id: generateId(),
    page_id: pageId,
    order_index: orderIndex,
    choice_text: 'New Choice...',
    target_page_id: null,
    affinity_character_id: null,
    affinity_id: null,
    affinity_value: 0,
    hint_text: '',
  }

  await db.put('page_choices', choice)
  return choice
}

export async function updateChoice(id, updates) {
  const db = await getDB()
  const existing = await db.get('page_choices', id)
  if (!existing) return null

  const updated = { ...existing, ...updates }
  await db.put('page_choices', updated)
  return updated
}

export async function deleteChoice(id) {
  const db = await getDB()
  await db.delete('page_choices', id)
}
