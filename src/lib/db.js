import { openDB } from 'idb'

const DB_NAME = 'portio-studio'
const DB_VERSION = 2

let dbInstance = null

export async function getDB() {
  if (dbInstance) return dbInstance

  dbInstance = await openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('projects')) {
        const store = db.createObjectStore('projects', { keyPath: 'id' })
        store.createIndex('updated_at', 'updated_at')
      }

      if (!db.objectStoreNames.contains('characters')) {
        const store = db.createObjectStore('characters', { keyPath: 'id' })
        store.createIndex('project_id', 'project_id')
      }

      if (!db.objectStoreNames.contains('affinities')) {
        const store = db.createObjectStore('affinities', { keyPath: 'id' })
        store.createIndex('character_id', 'character_id')
      }

      if (!db.objectStoreNames.contains('pages')) {
        const store = db.createObjectStore('pages', { keyPath: 'id' })
        store.createIndex('project_id', 'project_id')
        store.createIndex('project_page_number', ['project_id', 'page_number'], { unique: true })
      }

      if (!db.objectStoreNames.contains('dialog_lines')) {
        const store = db.createObjectStore('dialog_lines', { keyPath: 'id' })
        store.createIndex('page_id', 'page_id')
      }

      if (!db.objectStoreNames.contains('dialog_line_sprites')) {
        const store = db.createObjectStore('dialog_line_sprites', { keyPath: 'id' })
        store.createIndex('dialog_line_id', 'dialog_line_id')
      }

      if (!db.objectStoreNames.contains('page_choices')) {
        const store = db.createObjectStore('page_choices', { keyPath: 'id' })
        store.createIndex('page_id', 'page_id')
      }

      if (!db.objectStoreNames.contains('assets')) {
        const store = db.createObjectStore('assets', { keyPath: 'id' })
        store.createIndex('project_id', 'project_id')
      }

      if (db.objectStoreNames.contains('page_sprites')) {
        db.deleteObjectStore('page_sprites')
      }
    },
  })

  return dbInstance
}

export function generateId() {
  return crypto.randomUUID()
}
