import { getDB, generateId } from './db'

// Simpan file gambar (dari <input type="file">) sebagai Blob di IndexedDB
export async function saveAsset(projectId, file) {
  const db = await getDB()
  const id = generateId()

  const asset = {
    id,
    project_id: projectId,
    blob: file, // File object itu sendiri adalah turunan dari Blob, bisa langsung disimpan
    name: file.name,
    type: file.type,
    created_at: new Date().toISOString(),
  }

  await db.put('assets', asset)
  return id
}

// Ambil asset dan generate URL sementara yang bisa dipakai di <img src="...">
export async function getAssetUrl(assetId) {
  if (!assetId) return null

  const db = await getDB()
  const asset = await db.get('assets', assetId)
  if (!asset) return null

  return URL.createObjectURL(asset.blob)
}

export async function deleteAsset(assetId) {
  const db = await getDB()
  await db.delete('assets', assetId)
}
