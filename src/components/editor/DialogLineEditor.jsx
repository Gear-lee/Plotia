import { useState } from 'react'
import SpritePicker from './SpritePicker'

function DialogLineEditor({
  line,
  index,
  characters,
  projectId,
  isCollapsed,
  onToggleCollapse,
  onUpdateLine,
  onRemoveLine,
  onAddSprite,
  onUpdateSprite,
  onUpdateSpriteMultiple,
  onRemoveSprite,
}) {
  const [showCharDropdown, setShowCharDropdown] = useState(false)

  function handleSelectCharacter(name) {
    onUpdateLine(line.id, 'character_name', name)
    setShowCharDropdown(false)
  }

  function handleToggle() {
    onToggleCollapse(line.id)
  }

  return (
    <div className="bg-black/40 border border-white/10 rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <button onClick={handleToggle} className="flex items-center gap-2 text-left flex-1">
          <span className={`text-slate-400 text-xs transition-transform ${isCollapsed ? '' : 'rotate-90'}`}>▸</span>
          <span className="text-slate-300 text-sm font-bold">Dialog {index + 1}</span>
          {isCollapsed && line.character_name && (
            <span className="text-slate-500 text-xs truncate">— {line.character_name}</span>
          )}
        </button>
        <button onClick={() => onRemoveLine(line.id)} className="text-red-400 text-xs font-bold">
          Remove
        </button>
      </div>

      {!isCollapsed && (
        <>
          <div className="relative">
            <button
              onClick={() => setShowCharDropdown(!showCharDropdown)}
              className="w-full bg-slate-900 border border-white/10 p-3 rounded-xl text-sm text-left flex items-center justify-between"
            >
              <span className={line.character_name ? 'text-white' : 'text-slate-500'}>
                {line.character_name || '-- No character --'}
              </span>
              <span className="text-slate-500">▾</span>
            </button>

            {showCharDropdown && (
              <div className="absolute z-20 mt-1 w-full bg-slate-900 border border-white/10 rounded-xl overflow-hidden shadow-2xl max-h-56 overflow-y-auto">
                <button
                  onClick={() => handleSelectCharacter('')}
                  className="w-full text-left px-4 py-3 text-sm text-slate-500 hover:bg-white/5"
                >
                  -- No character --
                </button>
                {characters.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => handleSelectCharacter(c.name)}
                    className="w-full text-left px-4 py-3 text-sm text-white hover:bg-white/5 flex items-center gap-2"
                  >
                    {c.name}
                    {c.role === 'mc' && <span className="text-pink-500 text-[10px] font-bold">MC</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          <textarea
            placeholder="Dialogue text..."
            value={line.dialog_text}
            onChange={(e) => onUpdateLine(line.id, 'dialog_text', e.target.value)}
            rows={2}
            className="w-full bg-slate-900 border border-white/10 p-3 rounded-xl text-sm focus:border-pink-500 outline-none resize-none"
          />

          <div className="space-y-2">
            <p className="text-slate-500 text-xs font-bold">Sprites</p>
            {line.sprites.map((sprite) => (
              <SpritePicker
                key={sprite.id}
                sprite={sprite}
                projectId={projectId}
                onChange={(field, value) => onUpdateSprite(line.id, sprite.id, field, value)}
                onChangeMultiple={(updates) => onUpdateSpriteMultiple(line.id, sprite.id, updates)}
                onRemove={() => onRemoveSprite(line.id, sprite.id)}
              />
            ))}

            <button
              onClick={() => onAddSprite(line.id)}
              className="w-full bg-slate-900/50 border border-dashed border-white/15 rounded-xl p-2.5 text-slate-400 text-xs hover:bg-slate-800 transition-all"
            >
              + Add Sprite
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default DialogLineEditor
