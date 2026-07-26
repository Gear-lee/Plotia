import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { getPagesByProject, getPageByNumber, createPage, updatePage } from '../lib/pageStore'
import {
  getDialogLinesByPage,
  createDialogLine,
  updateDialogLine,
  deleteDialogLine,
  createDialogLineSprite,
  updateDialogLineSprite,
  deleteDialogLineSprite,
} from '../lib/dialogLineStore'
import { getChoicesByPage, createChoice, updateChoice, deleteChoice } from '../lib/choiceStore'
import { getCharactersByProject } from '../lib/characterStore'
import { getAssetUrl, saveAsset } from '../lib/assetStore'
import { BACKGROUND_PRESETS } from '../data/presetAssets'
import GalleryPicker from '../components/GalleryPicker'
import DialogLineEditor from '../components/editor/DialogLineEditor'
import GamePreview from '../components/editor/GamePreview'

function getBackgroundPresetById(id) {
  return BACKGROUND_PRESETS.find((p) => p.id === id)
}

function StoryEditor() {
  const navigate = useNavigate()
  const { projectId } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const currentPageNumber = parseInt(searchParams.get('page') || '1', 10)

  const [loading, setLoading] = useState(true)
  const [allPageNumbers, setAllPageNumbers] = useState([])
  const [currentPage, setCurrentPage] = useState(null)
  const [characters, setCharacters] = useState([])
  const [dialogLines, setDialogLines] = useState([])
  const [choices, setChoices] = useState([])
  const [showBgGallery, setShowBgGallery] = useState(false)
  const [bgThumbnail, setBgThumbnail] = useState('')
  const [bgPreviewUrl, setBgPreviewUrl] = useState('')

  // State untuk Game Preview
  const [collapsedLines, setCollapsedLines] = useState({}) // { lineId: true/false }
  const [activeLineId, setActiveLineId] = useState(null)
  const [isRollback, setIsRollback] = useState(false)

  useEffect(() => {
    init()
  }, [projectId, currentPageNumber])

  async function init() {
    setLoading(true)

    const chars = await getCharactersByProject(projectId)
    setCharacters(chars)

    const pages = await getPagesByProject(projectId)
    let pageNumbers = pages.map((p) => p.page_number)

    if (pageNumbers.length === 0) {
      const newPage = await createPage(projectId, 1)
      pageNumbers = [1]
      setAllPageNumbers(pageNumbers)
      await loadPageContent(newPage)
      setLoading(false)
      return
    }

    setAllPageNumbers(pageNumbers)

    let pageData = await getPageByNumber(projectId, currentPageNumber)

    if (!pageData) {
      setSearchParams({ page: pageNumbers[0] })
      return
    }

    await loadPageContent(pageData)
    setLoading(false)
  }

  async function loadPageContent(pageData) {
    setCurrentPage(pageData)

    const lines = await getDialogLinesByPage(pageData.id)
    setDialogLines(lines)

    // Default: semua dialog collapsed, kecuali yang pertama (biar preview langsung ada isinya)
    const initialCollapsed = {}
    lines.forEach((line, idx) => {
      initialCollapsed[line.id] = idx !== 0
    })
    setCollapsedLines(initialCollapsed)
    setActiveLineId(lines.length > 0 ? lines[0].id : null)
    setIsRollback(false)

    const choiceData = await getChoicesByPage(pageData.id)
    setChoices(choiceData)

    await loadBgThumbnail(pageData)
  }

  async function loadBgThumbnail(pageData) {
    if (pageData.background_type === 'preset' && pageData.background_preset_id) {
      const preset = getBackgroundPresetById(pageData.background_preset_id)
      const url = preset ? preset.thumbnail : ''
      setBgThumbnail(url)
      setBgPreviewUrl(url)
    } else if (pageData.background_type === 'upload' && pageData.background_asset_id) {
      const url = await getAssetUrl(pageData.background_asset_id)
      setBgThumbnail(url)
      setBgPreviewUrl(url)
    } else {
      setBgThumbnail('')
      setBgPreviewUrl('')
    }
  }

  async function handleSelectBgPreset(preset) {
    const updated = await updatePage(currentPage.id, {
      background_type: 'preset',
      background_preset_id: preset.id,
      background_asset_id: null,
    })
    setCurrentPage(updated)
    setBgThumbnail(preset.thumbnail)
    setBgPreviewUrl(preset.thumbnail)
  }

  async function handleUploadBg(file) {
    const assetId = await saveAsset(projectId, file)
    const updated = await updatePage(currentPage.id, {
      background_type: 'upload',
      background_asset_id: assetId,
      background_preset_id: null,
    })
    setCurrentPage(updated)
    const url = await getAssetUrl(assetId)
    setBgThumbnail(url)
    setBgPreviewUrl(url)
  }

  async function handleAddDialogLine() {
    const line = await createDialogLine(currentPage.id, dialogLines.length)
    setDialogLines([...dialogLines, line])
    setCollapsedLines({ ...collapsedLines, [line.id]: false })
    setActiveLineId(line.id)
  }

  async function handleUpdateLine(lineId, field, value) {
    setDialogLines(dialogLines.map((l) => (l.id === lineId ? { ...l, [field]: value } : l)))
    await updateDialogLine(lineId, { [field]: value })
  }

  async function handleRemoveLine(lineId) {
    await deleteDialogLine(lineId)
    const remaining = dialogLines.filter((l) => l.id !== lineId)
    setDialogLines(remaining)
    if (activeLineId === lineId) {
      setActiveLineId(remaining.length > 0 ? remaining[0].id : null)
    }
  }

  async function handleAddSprite(lineId) {
    const line = dialogLines.find((l) => l.id === lineId)
    const sprite = await createDialogLineSprite(lineId, line.sprites.length)
    setDialogLines(
      dialogLines.map((l) => (l.id === lineId ? { ...l, sprites: [...l.sprites, sprite] } : l))
    )
  }

  async function handleUpdateSprite(lineId, spriteId, field, value) {
    setDialogLines(
      dialogLines.map((l) =>
        l.id === lineId
          ? { ...l, sprites: l.sprites.map((s) => (s.id === spriteId ? { ...s, [field]: value } : s)) }
          : l
      )
    )
    await updateDialogLineSprite(spriteId, { [field]: value })
  }

  async function handleUpdateSpriteMultiple(lineId, spriteId, updates) {
    setDialogLines(
      dialogLines.map((l) =>
        l.id === lineId
          ? { ...l, sprites: l.sprites.map((s) => (s.id === spriteId ? { ...s, ...updates } : s)) }
          : l
      )
    )
    await updateDialogLineSprite(spriteId, updates)
  }

  async function handleRemoveSprite(lineId, spriteId) {
    await deleteDialogLineSprite(spriteId)
    setDialogLines(
      dialogLines.map((l) =>
        l.id === lineId ? { ...l, sprites: l.sprites.filter((s) => s.id !== spriteId) } : l
      )
    )
  }

  async function handleAddChoice() {
    const choice = await createChoice(currentPage.id, choices.length)
    setChoices([...choices, choice])
  }

  async function handleUpdateChoice(choiceId, field, value) {
    setChoices(choices.map((c) => (c.id === choiceId ? { ...c, [field]: value } : c)))
    await updateChoice(choiceId, { [field]: value })
  }

  async function handleRemoveChoice(choiceId) {
    await deleteChoice(choiceId)
    setChoices(choices.filter((c) => c.id !== choiceId))
  }

  async function handleCreateAndGoNextPage(choiceId) {
    const maxPage = allPageNumbers.reduce((max, n) => Math.max(max, n), 0)
    const newPageNumber = maxPage + 1
    const newPage = await createPage(projectId, newPageNumber)

    await updateChoice(choiceId, { target_page_id: newPage.id })
    setChoices(choices.map((c) => (c.id === choiceId ? { ...c, target_page_id: newPage.id } : c)))

    navigate(`/project/${projectId}/editor?page=${newPageNumber}`)
  }

  function goToPage(num) {
    setSearchParams({ page: num })
  }

  // Toggle collapse Dialog Line, dan set sebagai active line kalau baru saja di-expand
  function handleToggleCollapse(lineId) {
    const willBeCollapsed = !collapsedLines[lineId]
    setCollapsedLines({ ...collapsedLines, [lineId]: willBeCollapsed })

    if (!willBeCollapsed) {
      // Baru saja di-expand -> jadi acuan Preview
      setActiveLineId(lineId)
    }
  }

  // Navigasi Preview: next/prev berdasarkan urutan dialogLines
  function handlePreviewNext() {
    const idx = dialogLines.findIndex((l) => l.id === activeLineId)
    if (idx === -1 || idx >= dialogLines.length - 1) return
    setActiveLineId(dialogLines[idx + 1].id)
  }

  function handlePreviewPrev() {
    const idx = dialogLines.findIndex((l) => l.id === activeLineId)
    if (idx <= 0) return
    setActiveLineId(dialogLines[idx - 1].id)
  }

  const activeLine = dialogLines.find((l) => l.id === activeLineId) || null

  if (loading) {
    return (
      <div className="bg-[#0b071e] text-white min-h-screen flex items-center justify-center">
        <p className="text-slate-400">Loading...</p>
      </div>
    )
  }

  return (
    <div className="bg-[#0b071e] text-white min-h-screen flex flex-col">
      {/* Sticky header + preview */}
      <div className="sticky top-0 z-30 bg-[#0b071e] pb-3 border-b border-white/5">
        <div className="flex items-center gap-3 px-6 pt-6 mb-3">
          <button onClick={() => navigate(`/project/${projectId}`)} className="text-2xl">‹</button>
          <h1 className="text-xl font-black">Page {currentPageNumber}</h1>
        </div>

        <div className="px-6">
          <GamePreview
            backgroundUrl={bgPreviewUrl}
            currentLine={activeLine}
            onNext={handlePreviewNext}
            onPrev={handlePreviewPrev}
            isRollback={isRollback}
            onToggleRollback={() => setIsRollback(!isRollback)}
          />
        </div>
      </div>

      {/* Scrollable form area */}
      <div className="flex-1 px-6 py-4 pb-24">
        <div className="mb-4">
          <label className="text-slate-400 text-sm mb-1 block">Background</label>
          <button
            onClick={() => setShowBgGallery(true)}
            className="w-20 h-20 rounded-xl overflow-hidden bg-slate-900 border border-white/10 hover:border-pink-500 transition-all flex items-center justify-center"
          >
            {bgThumbnail ? (
              <img src={bgThumbnail} className="w-full h-full object-cover" alt="background" />
            ) : (
              <span className="text-slate-500 text-[10px] text-center px-1">Tap to choose</span>
            )}
          </button>
        </div>

        <div className="space-y-3 mb-4">
          <p className="text-slate-400 text-sm font-bold">Dialogue</p>
          {dialogLines.map((line, idx) => (
            <DialogLineEditor
              key={line.id}
              line={line}
              index={idx}
              characters={characters}
              projectId={projectId}
              isCollapsed={!!collapsedLines[line.id]}
              onToggleCollapse={handleToggleCollapse}
              onUpdateLine={handleUpdateLine}
              onRemoveLine={handleRemoveLine}
              onAddSprite={handleAddSprite}
              onUpdateSprite={handleUpdateSprite}
              onUpdateSpriteMultiple={handleUpdateSpriteMultiple}
              onRemoveSprite={handleRemoveSprite}
            />
          ))}

          <button
            onClick={handleAddDialogLine}
            className="w-full bg-black/40 border border-dashed border-white/20 rounded-2xl p-4 text-slate-400 hover:bg-black/60 transition-all"
          >
            + Add Dialog
          </button>
        </div>

        <div className="space-y-3 mb-6">
          <p className="text-slate-400 text-sm font-bold">Choices (Branch)</p>
          {choices.map((choice) => (
            <div key={choice.id} className="bg-black/40 border border-white/10 rounded-2xl p-4 space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={choice.choice_text}
                  onChange={(e) => handleUpdateChoice(choice.id, 'choice_text', e.target.value)}
                  className="flex-1 bg-slate-900 border border-white/10 p-2 rounded-lg text-sm outline-none"
                />
                <button onClick={() => handleRemoveChoice(choice.id)} className="text-red-400 text-xs font-bold px-2">
                  ✕
                </button>
              </div>
              <select
                value={choice.target_page_id || ''}
                onChange={(e) => {
                  if (e.target.value === 'create_new') {
                    handleCreateAndGoNextPage(choice.id)
                  } else {
                    handleUpdateChoice(choice.id, 'target_page_id', e.target.value || null)
                  }
                }}
                className="w-full bg-slate-900 border border-white/10 p-2 rounded-lg text-xs outline-none"
              >
                <option value="">-- Disconnected --</option>
                <option value="create_new">+ Create New Page & Go</option>
              </select>
            </div>
          ))}

          {choices.length < 5 && (
            <button
              onClick={handleAddChoice}
              className="w-full bg-black/40 border border-dashed border-white/20 rounded-2xl p-4 text-slate-400 hover:bg-black/60 transition-all"
            >
              + Add Choice
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2 justify-center">
          {allPageNumbers.map((num) => (
            <button
              key={num}
              onClick={() => goToPage(num)}
              className={`w-10 h-10 rounded-lg font-bold text-sm transition-all ${
                num === currentPageNumber ? 'bg-pink-600 text-white' : 'bg-black/40 border border-white/10 text-slate-400'
              }`}
            >
              {num}
            </button>
          ))}
        </div>
      </div>

      {showBgGallery && (
        <GalleryPicker
          title="Choose Background"
          presets={BACKGROUND_PRESETS}
          onSelectPreset={handleSelectBgPreset}
          onUploadFile={handleUploadBg}
          onClose={() => setShowBgGallery(false)}
        />
      )}
    </div>
  )
}

export default StoryEditor
