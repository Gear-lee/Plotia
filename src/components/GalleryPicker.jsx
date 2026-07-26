import { useState } from 'react'

function GalleryPicker({ title, presets, onSelectPreset, onUploadFile, onClose }) {
  const [uploading, setUploading] = useState(false)

  async function handleFileChange(e) {
    const file = e.target.files[0]
    if (!file) return

    setUploading(true)
    await onUploadFile(file)
    setUploading(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-slate-900 border border-white/10 rounded-3xl p-5 w-full max-w-md max-h-[80vh] overflow-y-auto space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black">{title}</h2>
          <button onClick={onClose} className="text-slate-400 text-2xl leading-none">×</button>
        </div>

        <label className="block w-full bg-pink-600/10 border border-dashed border-pink-500/40 p-4 rounded-2xl text-center cursor-pointer hover:bg-pink-600/20 transition-all">
          <span className="text-pink-400 font-bold text-sm">
            {uploading ? 'Uploading...' : '+ Upload Your Own Image'}
          </span>
          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" disabled={uploading} />
        </label>

        <div>
          <p className="text-slate-500 text-xs font-bold uppercase tracking-wide mb-2">Presets</p>
          <div className="grid grid-cols-3 gap-3">
            {presets.map((preset) => (
              <button
                key={preset.id}
                onClick={() => {
                  onSelectPreset(preset)
                  onClose()
                }}
                className="flex flex-col items-center gap-1 group"
              >
                <div className="w-full aspect-square rounded-xl overflow-hidden bg-slate-800 border-2 border-transparent group-hover:border-pink-500 transition-all">
                  <img
                    src={preset.thumbnail}
                    className="w-full h-full object-cover"
                    style={{ objectPosition: 'top center' }}
                    alt={preset.name}
                  />
                </div>
                <span className="text-xs text-slate-400 truncate w-full text-center">{preset.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default GalleryPicker
