import { useEffect, useState } from 'react'
import { getPresetById } from '../../data/presetAssets'
import { saveAsset, getAssetUrl } from '../../lib/assetStore'
import GalleryPicker from '../GalleryPicker'
import { CHARACTER_PRESETS } from '../../data/presetAssets'

const ENTER_EXIT_EFFECTS = [
  { id: 'none', name: 'None' },
  { id: 'fade', name: 'Fade' },
  { id: 'slide_left', name: 'Slide from Left' },
  { id: 'slide_right', name: 'Slide from Right' },
]

const REACTION_EFFECTS = [
  { id: 'none', name: 'None' },
  { id: 'shake', name: 'Shake' },
]

function SpritePicker({ sprite, projectId, onChange, onChangeMultiple, onRemove }) {
  const [showGallery, setShowGallery] = useState(false)
  const [localX, setLocalX] = useState(sprite.position ?? 50)
  const [localY, setLocalY] = useState(sprite.sprite_y_offset ?? 0)
  const [localZoom, setLocalZoom] = useState(sprite.sprite_zoom ?? 100)
  const [thumbnailUrl, setThumbnailUrl] = useState('')

  useEffect(() => {
    setLocalX(sprite.position ?? 50)
    setLocalY(sprite.sprite_y_offset ?? 0)
    setLocalZoom(sprite.sprite_zoom ?? 100)
    loadThumbnail()
  }, [sprite.id, sprite.sprite_mode, sprite.sprite_character_id, sprite.sprite_asset_id])

  async function loadThumbnail() {
    if (sprite.sprite_mode === 'preset' && sprite.sprite_character_id) {
      const preset = getPresetById(sprite.sprite_character_id)
      setThumbnailUrl(preset ? preset.thumbnail : '')
    } else if (sprite.sprite_mode === 'upload' && sprite.sprite_asset_id) {
      const url = await getAssetUrl(sprite.sprite_asset_id)
      setThumbnailUrl(url)
    } else {
      setThumbnailUrl('')
    }
  }

  async function handleSelectPreset(preset) {
    // Gabung jadi 1 update, bukan 2-3 onChange terpisah (biar nggak race condition)
    onChangeMultiple({
      sprite_mode: 'preset',
      sprite_character_id: preset.id,
      sprite_asset_id: null,
    })
  }

  async function handleUploadFile(file) {
    const assetId = await saveAsset(projectId, file)
    onChangeMultiple({
      sprite_mode: 'upload',
      sprite_asset_id: assetId,
      sprite_character_id: null,
    })
  }

  return (
    <div className="bg-slate-950/60 border border-white/10 rounded-2xl p-3 space-y-3">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setShowGallery(true)}
          className="w-14 h-14 rounded-xl bg-slate-800 overflow-hidden flex-shrink-0 border-2 border-white/10 hover:border-pink-500 transition-all"
        >
          {thumbnailUrl ? (
            <img
              src={thumbnailUrl}
              className="w-full h-full object-cover"
              style={{ objectPosition: 'top center' }}
              alt="sprite"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-600 text-[9px]">Choose</div>
          )}
        </button>
        <p className="text-slate-400 text-xs flex-1">Tap to choose sprite</p>
        <button onClick={onRemove} className="text-red-400 text-xs font-bold">Remove</button>
      </div>

      <div className="space-y-3">
        <div>
          <div className="flex justify-between text-xs text-slate-400 mb-1">
            <span>Horizontal Position</span>
            <span>{localX}%</span>
          </div>
          <input
            type="range" min="0" max="100" value={localX}
            onChange={(e) => setLocalX(parseInt(e.target.value, 10))}
            onMouseUp={() => onChange('position', localX)}
            onTouchEnd={() => onChange('position', localX)}
            className="w-full h-2 bg-pink-600 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs text-slate-400 mb-1">
            <span>Vertical Position</span>
            <span>{localY}</span>
          </div>
          <input
            type="range" min="-100" max="100" value={localY}
            onChange={(e) => setLocalY(parseInt(e.target.value, 10))}
            onMouseUp={() => onChange('sprite_y_offset', localY)}
            onTouchEnd={() => onChange('sprite_y_offset', localY)}
            className="w-full h-2 bg-green-600 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        <div>
          <div className="flex justify-between text-xs text-slate-400 mb-1">
            <span>Zoom</span>
            <span>{localZoom}%</span>
          </div>
          <input
            type="range" min="100" max="250" value={localZoom}
            onChange={(e) => setLocalZoom(parseInt(e.target.value, 10))}
            onMouseUp={() => onChange('sprite_zoom', localZoom)}
            onTouchEnd={() => onChange('sprite_zoom', localZoom)}
            className="w-full h-2 bg-blue-600 rounded-lg appearance-none cursor-pointer"
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-3">
        <div>
          <label className="text-slate-500 text-[10px] mb-1 block">Enter</label>
          <select
            value={sprite.sprite_enter_effect || 'none'}
            onChange={(e) => onChange('sprite_enter_effect', e.target.value)}
            className="w-full bg-slate-900 border border-white/10 p-1.5 rounded-lg text-xs outline-none"
          >
            {ENTER_EXIT_EFFECTS.map((eff) => <option key={eff.id} value={eff.id}>{eff.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-slate-500 text-[10px] mb-1 block">Exit</label>
          <select
            value={sprite.sprite_exit_effect || 'none'}
            onChange={(e) => onChange('sprite_exit_effect', e.target.value)}
            className="w-full bg-slate-900 border border-white/10 p-1.5 rounded-lg text-xs outline-none"
          >
            {ENTER_EXIT_EFFECTS.map((eff) => <option key={eff.id} value={eff.id}>{eff.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-slate-500 text-[10px] mb-1 block">Reaction</label>
          <select
            value={sprite.sprite_reaction_effect || 'none'}
            onChange={(e) => onChange('sprite_reaction_effect', e.target.value)}
            className="w-full bg-slate-900 border border-white/10 p-1.5 rounded-lg text-xs outline-none"
          >
            {REACTION_EFFECTS.map((eff) => <option key={eff.id} value={eff.id}>{eff.name}</option>)}
          </select>
        </div>
      </div>

      {showGallery && (
        <GalleryPicker
          title="Choose Sprite"
          presets={CHARACTER_PRESETS}
          onSelectPreset={handleSelectPreset}
          onUploadFile={handleUploadFile}
          onClose={() => setShowGallery(false)}
        />
      )}
    </div>
  )
}

export default SpritePicker
