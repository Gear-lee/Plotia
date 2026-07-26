import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getProject, updateProject } from '../lib/projectStore'
import { saveAsset, getAssetUrl } from '../lib/assetStore'
import { FONT_OPTIONS, getFontById } from '../data/fontOptions'

function LivePreview({ title, titleCoverType, titleCoverUrl, coverUrl, devNameType, devNameUrl, devName, fontChoice }) {
  const font = getFontById(fontChoice)

  return (
    <div
      className="w-full max-w-md mx-auto rounded-2xl overflow-hidden bg-black border border-white/10"
      style={{ fontFamily: font.family }}
    >
      <div className="relative w-full" style={{ aspectRatio: '16 / 9' }}>
        {coverUrl ? (
          <img src={coverUrl} className="absolute inset-0 w-full h-full object-cover" alt="cover" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-b from-slate-800 to-slate-900" />
        )}

        <div className="absolute inset-0 bg-black/30 flex flex-col justify-between p-3 pointer-events-none">
          <div className="flex justify-center pt-2">
            {titleCoverType === 'image' && titleCoverUrl ? (
              <img src={titleCoverUrl} className="max-h-10 object-contain" alt="title" />
            ) : (
              <h1 className="text-white text-lg font-black text-center drop-shadow-lg">
                {title || 'Untitled'}
              </h1>
            )}
          </div>

          <div className="flex gap-2 items-center justify-center pb-1">
            <button className="px-4 py-1.5 bg-pink-600/90 rounded-full text-white text-[10px] font-bold">Start</button>
            <button className="px-4 py-1.5 bg-white/10 rounded-full text-white text-[10px] font-bold">Load</button>
            <button className="px-4 py-1.5 bg-white/10 rounded-full text-white text-[10px] font-bold">About</button>
          </div>

          <div className="absolute bottom-1 right-2">
            {devNameType === 'image' && devNameUrl ? (
              <img src={devNameUrl} className="max-h-4 object-contain" alt="dev" />
            ) : (
              <p className="text-white/70 text-[8px]">{devName || ''}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function GeneralSettings() {
  const navigate = useNavigate()
  const { projectId } = useParams()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [title, setTitle] = useState('')
  const [coverAssetId, setCoverAssetId] = useState(null)
  const [coverUrl, setCoverUrl] = useState('')

  const [titleCoverType, setTitleCoverType] = useState('text')
  const [titleCoverText, setTitleCoverText] = useState('')
  const [titleCoverAssetId, setTitleCoverAssetId] = useState(null)
  const [titleCoverUrl, setTitleCoverUrl] = useState('')

  const [devNameType, setDevNameType] = useState('text')
  const [devName, setDevName] = useState('')
  const [devNameAssetId, setDevNameAssetId] = useState(null)
  const [devNameUrl, setDevNameUrl] = useState('')

  const [aboutGame, setAboutGame] = useState('')
  const [fontChoice, setFontChoice] = useState('default')
  const [walkthroughEnabled, setWalkthroughEnabled] = useState(false)

  useEffect(() => {
    init()
  }, [projectId])

  async function init() {
    const project = await getProject(projectId)
    if (!project) {
      alert('Project not found.')
      navigate('/')
      return
    }

    setTitle(project.title || '')
    setCoverAssetId(project.title_screen_asset_id || null)
    setTitleCoverType(project.title_cover_type || 'text')
    setTitleCoverText(project.title_cover_content || '')
    setDevNameType(project.developer_name_type || 'text')
    setDevName(project.developer_name || '')
    setDevNameAssetId(project.developer_name_asset_id || null)
    setAboutGame(project.about_game || '')
    setFontChoice(project.font_choice || 'default')
    setWalkthroughEnabled(project.walkthrough_hints_enabled || false)

    if (project.title_screen_asset_id) {
      setCoverUrl(await getAssetUrl(project.title_screen_asset_id))
    }
    if (project.developer_name_asset_id) {
      setDevNameUrl(await getAssetUrl(project.developer_name_asset_id))
    }

    setLoading(false)
  }

  async function persist(updates) {
    setSaving(true)
    await updateProject(projectId, updates)
    setSaving(false)
  }

  async function handleCoverUpload(e) {
    const file = e.target.files[0]
    if (!file) return

    const assetId = await saveAsset(projectId, file)
    setCoverAssetId(assetId)
    setCoverUrl(await getAssetUrl(assetId))
    await persist({ title_screen_asset_id: assetId })
  }

  async function handleTitleCoverImageUpload(e) {
    const file = e.target.files[0]
    if (!file) return

    const assetId = await saveAsset(projectId, file)
    setTitleCoverAssetId(assetId)
    setTitleCoverUrl(await getAssetUrl(assetId))
    await persist({ title_cover_content: assetId })
  }

  async function handleDevNameImageUpload(e) {
    const file = e.target.files[0]
    if (!file) return

    const assetId = await saveAsset(projectId, file)
    setDevNameAssetId(assetId)
    setDevNameUrl(await getAssetUrl(assetId))
    await persist({ developer_name_asset_id: assetId })
  }

  function handleTitleChange(value) {
    setTitle(value)
    persist({ title: value })
  }

  function handleTitleCoverTypeChange(value) {
    setTitleCoverType(value)
    persist({ title_cover_type: value })
  }

  function handleTitleCoverTextChange(value) {
    setTitleCoverText(value)
    persist({ title_cover_content: value })
  }

  function handleDevNameTypeChange(value) {
    setDevNameType(value)
    persist({ developer_name_type: value })
  }

  function handleDevNameChange(value) {
    setDevName(value)
    persist({ developer_name: value })
  }

  function handleAboutGameChange(value) {
    setAboutGame(value)
    persist({ about_game: value })
  }

  function handleFontChange(value) {
    setFontChoice(value)
    persist({ font_choice: value })
  }

  function handleWalkthroughToggle() {
    const newValue = !walkthroughEnabled
    setWalkthroughEnabled(newValue)
    persist({ walkthrough_hints_enabled: newValue })
  }

  if (loading) {
    return (
      <div className="bg-[#0b071e] text-white min-h-screen flex items-center justify-center">
        <p className="text-slate-400">Loading...</p>
      </div>
    )
  }

  return (
    <div className="bg-[#0b071e] text-white min-h-screen p-6 space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(`/project/${projectId}`)} className="text-2xl">‹</button>
        <h1 className="text-2xl font-black">General Settings</h1>
        <span className="text-xs text-slate-500 ml-auto">{saving ? 'Saving...' : 'Saved'}</span>
      </div>

      <div>
        <label className="text-slate-400 text-sm mb-2 block">Live Preview</label>
        <LivePreview
          title={title}
          titleCoverType={titleCoverType}
          titleCoverUrl={titleCoverType === 'text' ? '' : titleCoverUrl}
          coverUrl={coverUrl}
          devNameType={devNameType}
          devNameUrl={devNameUrl}
          devName={devName}
          fontChoice={fontChoice}
        />
      </div>

      <div>
        <label className="text-slate-400 text-sm mb-1 block">
          Game Title <span className="text-slate-600">(internal project name)</span>
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          className="w-full bg-slate-900 border border-white/10 p-4 rounded-xl focus:border-pink-500 outline-none"
        />
      </div>

      <div>
        <label className="text-slate-400 text-sm mb-1 block">Game Cover</label>
        <p className="text-slate-600 text-xs mb-2">💡 Tip: images with a 16:9 ratio will look best</p>
        <label className="block w-full bg-slate-900 border border-white/10 p-4 rounded-xl text-center cursor-pointer hover:bg-slate-800 transition-all">
          <span className="text-pink-500 font-bold text-sm">
            {coverAssetId ? 'Change Image' : 'Upload Image'}
          </span>
          <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" />
        </label>
      </div>

      <div>
        <label className="text-slate-400 text-sm mb-1 block">
          Game Title Cover <span className="text-slate-600">(shown on cover screen)</span>
        </label>
        <div className="flex gap-2 mb-2">
          <button
            onClick={() => handleTitleCoverTypeChange('text')}
            className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
              titleCoverType === 'text' ? 'bg-pink-600 text-white' : 'bg-slate-900 text-slate-400'
            }`}
          >
            Text
          </button>
          <button
            onClick={() => handleTitleCoverTypeChange('image')}
            className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
              titleCoverType === 'image' ? 'bg-pink-600 text-white' : 'bg-slate-900 text-slate-400'
            }`}
          >
            Upload Image
          </button>
        </div>

        {titleCoverType === 'text' ? (
          <input
            type="text"
            placeholder="Game title shown on cover"
            value={titleCoverText}
            onChange={(e) => handleTitleCoverTextChange(e.target.value)}
            className="w-full bg-slate-900 border border-white/10 p-4 rounded-xl focus:border-pink-500 outline-none"
          />
        ) : (
          <label className="block w-full bg-slate-900 border border-white/10 p-4 rounded-xl text-center cursor-pointer hover:bg-slate-800 transition-all">
            <span className="text-pink-500 font-bold text-sm">
              {titleCoverAssetId ? 'Change Image' : 'Upload Image'}
            </span>
            <input type="file" accept="image/*" onChange={handleTitleCoverImageUpload} className="hidden" />
          </label>
        )}
      </div>

      <div>
        <label className="text-slate-400 text-sm mb-1 block">Developer Name</label>
        <div className="flex gap-2 mb-2">
          <button
            onClick={() => handleDevNameTypeChange('text')}
            className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
              devNameType === 'text' ? 'bg-pink-600 text-white' : 'bg-slate-900 text-slate-400'
            }`}
          >
            Text
          </button>
          <button
            onClick={() => handleDevNameTypeChange('image')}
            className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
              devNameType === 'image' ? 'bg-pink-600 text-white' : 'bg-slate-900 text-slate-400'
            }`}
          >
            Upload Image
          </button>
        </div>

        {devNameType === 'text' ? (
          <input
            type="text"
            placeholder="Your studio/name"
            value={devName}
            onChange={(e) => handleDevNameChange(e.target.value)}
            className="w-full bg-slate-900 border border-white/10 p-4 rounded-xl focus:border-pink-500 outline-none"
          />
        ) : (
          <label className="block w-full bg-slate-900 border border-white/10 p-4 rounded-xl text-center cursor-pointer hover:bg-slate-800 transition-all">
            <span className="text-pink-500 font-bold text-sm">
              {devNameAssetId ? 'Change Image' : 'Upload Image'}
            </span>
            <input type="file" accept="image/*" onChange={handleDevNameImageUpload} className="hidden" />
          </label>
        )}
      </div>

      <div>
        <label className="text-slate-400 text-sm mb-1 block">
          About Game <span className="text-slate-600">(shown in-game on About screen)</span>
        </label>
        <textarea
          value={aboutGame}
          onChange={(e) => handleAboutGameChange(e.target.value)}
          rows={4}
          className="w-full bg-slate-900 border border-white/10 p-4 rounded-xl focus:border-pink-500 outline-none resize-none"
        />
      </div>

      <div>
        <label className="text-slate-400 text-sm mb-1 block">Font (used for UI and dialogue)</label>
        <select
          value={fontChoice}
          onChange={(e) => handleFontChange(e.target.value)}
          className="w-full bg-slate-900 border border-white/10 p-4 rounded-xl focus:border-pink-500 outline-none"
        >
          {FONT_OPTIONS.map((f) => (
            <option key={f.id} value={f.id}>{f.name}</option>
          ))}
        </select>
      </div>

      <div className="bg-black/40 border border-white/10 rounded-2xl p-4 flex items-center justify-between">
        <div>
          <p className="font-bold">Walkthrough Hints</p>
          <p className="text-slate-500 text-xs">Show affinity effect hints to players</p>
        </div>
        <button
          onClick={handleWalkthroughToggle}
          className={`w-12 h-7 rounded-full transition-all relative ${
            walkthroughEnabled ? 'bg-pink-600' : 'bg-slate-700'
          }`}
        >
          <div
            className={`w-5 h-5 rounded-full bg-white absolute top-1 transition-all ${
              walkthroughEnabled ? 'left-6' : 'left-1'
            }`}
          />
        </button>
      </div>
    </div>
  )
}

export default GeneralSettings
