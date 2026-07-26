import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  getCharactersByProject,
  createCharacter,
  updateCharacter,
  deleteCharacter,
  createAffinity,
  deleteAffinity,
} from '../lib/characterStore'
import { saveAsset, getAssetUrl } from '../lib/assetStore'
import { CHARACTER_PRESETS } from '../data/presetAssets'
import GalleryPicker from '../components/GalleryPicker'

function CharacterCard({ character, isMc, onUpdateName, onOpenGallery, onAddAffinity, onDeleteAffinity, canDelete, onDeleteCharacter, thumbnailUrl }) {
  const [newAffinityName, setNewAffinityName] = useState('')

  return (
    <div className="bg-black/40 border border-white/10 rounded-2xl p-5 space-y-4">
      <div className="flex items-center gap-3">
        <button
          onClick={() => onOpenGallery(character.id)}
          className="w-14 h-14 rounded-full bg-slate-800 overflow-hidden flex-shrink-0 border-2 border-white/10 hover:border-pink-500 transition-all"
        >
          {thumbnailUrl ? (
            <img
              src={thumbnailUrl}
              className="w-full h-full object-cover"
              style={{ objectPosition: 'top center' }}
              alt={character.name}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-600 text-[9px]">
              Choose
            </div>
          )}
        </button>

        <div className="flex-1">
          <input
            type="text"
            placeholder="Character Name"
            value={character.name}
            onChange={(e) => onUpdateName(character.id, e.target.value)}
            className="w-full bg-slate-900 border border-white/10 p-2 rounded-lg text-sm focus:border-pink-500 outline-none"
          />
        </div>

        {canDelete && (
          <button onClick={() => onDeleteCharacter(character.id)} className="text-red-400 text-xs font-bold px-2">
            Remove
          </button>
        )}
      </div>

      {!isMc && (
        <div className="space-y-2 pl-1">
          {character.affinities.map((aff) => (
            <div key={aff.id} className="flex items-center justify-between bg-slate-900/50 rounded-lg px-3 py-2">
              <span className="text-sm text-slate-300">{aff.name}</span>
              <button onClick={() => onDeleteAffinity(aff.id, character.id)} className="text-red-400 text-xs">✕</button>
            </div>
          ))}

          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Affinity name (e.g. Love, Trust)"
              value={newAffinityName}
              onChange={(e) => setNewAffinityName(e.target.value)}
              className="flex-1 bg-slate-900 border border-white/10 p-2 rounded-lg text-xs focus:border-pink-500 outline-none"
            />
            <button
              onClick={() => {
                if (!newAffinityName.trim()) return
                onAddAffinity(character.id, newAffinityName.trim())
                setNewAffinityName('')
              }}
              className="bg-pink-600 hover:bg-pink-500 text-white px-3 py-2 rounded-lg text-xs font-bold"
            >
              + Add Affinity
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function CharacterSettings() {
  const navigate = useNavigate()
  const { projectId } = useParams()
  const [loading, setLoading] = useState(true)
  const [mc, setMc] = useState(null)
  const [subCharacters, setSubCharacters] = useState([])
  const [thumbnails, setThumbnails] = useState({})
  const [galleryTargetId, setGalleryTargetId] = useState(null)

  useEffect(() => {
    init()
  }, [projectId])

  async function init() {
    const characters = await getCharactersByProject(projectId)
    const mcData = characters.find((c) => c.role === 'mc')
    const subData = characters.filter((c) => c.role === 'sub')

    setMc(mcData || null)
    setSubCharacters(subData)

    await loadThumbnails(characters)
    setLoading(false)
  }

  async function loadThumbnails(characters) {
    const urls = {}
    for (const char of characters) {
      if (char.preset_id) {
        const preset = CHARACTER_PRESETS.find((p) => p.id === char.preset_id)
        if (preset) urls[char.id] = preset.thumbnail
      } else if (char.custom_asset_id) {
        urls[char.id] = await getAssetUrl(char.custom_asset_id)
      }
    }
    setThumbnails(urls)
  }

  async function handleCreateMc() {
    const character = await createCharacter(projectId, 'mc', 'Main Character')
    setMc({ ...character, affinities: [] })
  }

  async function handleAddSubCharacter() {
    const character = await createCharacter(projectId, 'sub', `Character ${subCharacters.length + 1}`)
    setSubCharacters([...subCharacters, { ...character, affinities: [] }])
  }

  async function handleUpdateName(characterId, newName) {
    if (mc && mc.id === characterId) {
      setMc({ ...mc, name: newName })
    } else {
      setSubCharacters(subCharacters.map((c) => (c.id === characterId ? { ...c, name: newName } : c)))
    }
    await updateCharacter(characterId, { name: newName })
  }

  async function handleSelectPreset(preset) {
    const characterId = galleryTargetId
    await updateCharacter(characterId, { preset_id: preset.id, custom_asset_id: null })

    if (mc && mc.id === characterId) {
      setMc({ ...mc, preset_id: preset.id, custom_asset_id: null })
    } else {
      setSubCharacters(subCharacters.map((c) => (c.id === characterId ? { ...c, preset_id: preset.id, custom_asset_id: null } : c)))
    }

    setThumbnails({ ...thumbnails, [characterId]: preset.thumbnail })
  }

  async function handleUploadFile(file) {
    const characterId = galleryTargetId
    const assetId = await saveAsset(projectId, file)
    await updateCharacter(characterId, { custom_asset_id: assetId, preset_id: null })

    if (mc && mc.id === characterId) {
      setMc({ ...mc, custom_asset_id: assetId, preset_id: null })
    } else {
      setSubCharacters(subCharacters.map((c) => (c.id === characterId ? { ...c, custom_asset_id: assetId, preset_id: null } : c)))
    }

    const url = await getAssetUrl(assetId)
    setThumbnails({ ...thumbnails, [characterId]: url })
  }

  async function handleAddAffinity(characterId, name) {
    const affinity = await createAffinity(characterId, name)
    setSubCharacters(
      subCharacters.map((c) => (c.id === characterId ? { ...c, affinities: [...c.affinities, affinity] } : c))
    )
  }

  async function handleDeleteAffinity(affinityId, characterId) {
    await deleteAffinity(affinityId)
    setSubCharacters(
      subCharacters.map((c) =>
        c.id === characterId ? { ...c, affinities: c.affinities.filter((a) => a.id !== affinityId) } : c
      )
    )
  }

  async function handleDeleteSubCharacter(characterId) {
    await deleteCharacter(characterId)
    setSubCharacters(subCharacters.filter((c) => c.id !== characterId))
  }

  if (loading) {
    return (
      <div className="bg-[#0b071e] text-white min-h-screen flex items-center justify-center">
        <p className="text-slate-400">Loading...</p>
      </div>
    )
  }

  return (
    <div className="bg-[#0b071e] text-white min-h-screen p-6">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(`/project/${projectId}`)} className="text-2xl">‹</button>
        <h1 className="text-2xl font-black">Character Settings</h1>
      </div>

      <h2 className="text-slate-400 text-sm font-bold mb-2 uppercase tracking-wide">Main Character</h2>
      {mc ? (
        <CharacterCard
          character={mc}
          isMc={true}
          thumbnailUrl={thumbnails[mc.id]}
          onUpdateName={handleUpdateName}
          onOpenGallery={setGalleryTargetId}
          canDelete={false}
        />
      ) : (
        <button
          onClick={handleCreateMc}
          className="w-full bg-black/40 border border-dashed border-white/20 rounded-2xl p-5 text-slate-400 hover:bg-black/60 transition-all"
        >
          + Set up Main Character
        </button>
      )}

      <h2 className="text-slate-400 text-sm font-bold mt-8 mb-2 uppercase tracking-wide">Sub Characters</h2>
      <div className="space-y-3">
        {subCharacters.map((char) => (
          <CharacterCard
            key={char.id}
            character={char}
            isMc={false}
            thumbnailUrl={thumbnails[char.id]}
            onUpdateName={handleUpdateName}
            onOpenGallery={setGalleryTargetId}
            onAddAffinity={handleAddAffinity}
            onDeleteAffinity={handleDeleteAffinity}
            canDelete={true}
            onDeleteCharacter={handleDeleteSubCharacter}
          />
        ))}
      </div>

      <button
        onClick={handleAddSubCharacter}
        className="w-full mt-3 bg-black/40 border border-dashed border-white/20 rounded-2xl p-4 text-slate-400 hover:bg-black/60 transition-all"
      >
        + Add Sub Character
      </button>

      {galleryTargetId && (
        <GalleryPicker
          title="Choose Character Appearance"
          presets={CHARACTER_PRESETS}
          onSelectPreset={handleSelectPreset}
          onUploadFile={handleUploadFile}
          onClose={() => setGalleryTargetId(null)}
        />
      )}
    </div>
  )
}

export default CharacterSettings
