import { useEffect, useRef, useState } from 'react'
import { getPresetById } from '../../data/presetAssets'
import { getAssetUrl } from '../../lib/assetStore'

function GamePreview({ backgroundUrl, currentLine, onNext, onPrev, isRollback, onToggleRollback }) {
  const textRef = useRef(null)
  const boxRef = useRef(null)
  const [fontSize, setFontSize] = useState(13)
  const [spriteUrls, setSpriteUrls] = useState({})

  const dialogName = currentLine?.character_name || ''
  const dialogText = currentLine?.dialog_text || ''
  const sprites = currentLine?.sprites || []

  useEffect(() => {
    loadSpriteUrls()
  }, [currentLine])

  useEffect(() => {
    if (!textRef.current || !boxRef.current) return
    let size = 13
    setFontSize(size)
    const maxHeight = boxRef.current.clientHeight

    const interval = setInterval(() => {
      if (textRef.current.scrollHeight <= maxHeight || size <= 8) {
        clearInterval(interval)
      } else {
        size -= 1
        setFontSize(size)
      }
    }, 10)

    return () => clearInterval(interval)
  }, [dialogText, dialogName])

  async function loadSpriteUrls() {
    if (!currentLine) {
      setSpriteUrls({})
      return
    }

    const urls = {}
    for (const sprite of sprites) {
      if (sprite.sprite_mode === 'preset' && sprite.sprite_character_id) {
        const preset = getPresetById(sprite.sprite_character_id)
        if (preset) urls[sprite.id] = preset.thumbnail
      } else if (sprite.sprite_mode === 'upload' && sprite.sprite_asset_id) {
        urls[sprite.id] = await getAssetUrl(sprite.sprite_asset_id)
      }
    }
    setSpriteUrls(urls)
  }

  function handleClick() {
    if (isRollback) {
      onPrev()
    } else {
      onNext()
    }
  }

  return (
    <div className="w-full max-w-md mx-auto rounded-2xl overflow-hidden bg-black border border-white/10">
      <div
        className="relative w-full cursor-pointer select-none"
        style={{ aspectRatio: '16 / 9' }}
        onClick={handleClick}
      >
        {backgroundUrl ? (
          <img src={backgroundUrl} className="absolute inset-0 w-full h-full object-cover" alt="background" />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-b from-slate-800 to-slate-900 flex items-center justify-center">
            <p className="text-slate-600 text-xs">No background set</p>
          </div>
        )}

        {sprites.map((sprite) => {
          const url = spriteUrls[sprite.id]
          if (!url) return null

          const leftPercent = sprite.position ?? 50
          const yOffset = sprite.sprite_y_offset ?? 0
          const zoom = (sprite.sprite_zoom ?? 100) / 100

          return (
            <img
              key={sprite.id}
              src={url}
              className="absolute bottom-0 h-[85%] object-contain"
              style={{
                left: `${leftPercent}%`,
                transform: `translateX(-50%) translateY(${yOffset}px) scale(${zoom})`,
                transformOrigin: 'bottom center',
                objectPosition: 'top center',
              }}
              alt="sprite"
            />
          )
        })}

        {(dialogName || dialogText) && (
          <div className="absolute bottom-0 left-0 right-0 flex flex-col justify-end" style={{ height: '35%' }}>
            {dialogName && (
              <div className="ml-3 flex-shrink-0">
                <span className="inline-block bg-pink-600 text-white font-bold px-3 py-0.5 rounded-t-md" style={{ fontSize: '10px' }}>
                  {dialogName}
                </span>
              </div>
            )}

            <div
              ref={boxRef}
              className="bg-black/80 backdrop-blur-sm p-3 overflow-hidden flex-1"
              style={{ marginTop: dialogName ? '-1px' : '0' }}
            >
              <div ref={textRef}>
                {dialogText && (
                  <p className="text-white leading-relaxed" style={{ fontSize: `${fontSize}px` }}>
                    {dialogText}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {!currentLine && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <p className="text-slate-500 text-xs">No dialogue yet — add one below</p>
          </div>
        )}
      </div>

      {/* Toolbar bawah preview */}
      <div className="flex items-center justify-between px-3 py-2 bg-slate-950/80 border-t border-white/5">
        <span className="text-slate-500 text-[10px]">Tap preview to {isRollback ? 'go back' : 'advance'}</span>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onToggleRollback()
          }}
          className={`text-[10px] font-bold px-3 py-1 rounded-full transition-all ${
            isRollback ? 'bg-orange-600 text-white' : 'bg-white/10 text-slate-400'
          }`}
        >
          {isRollback ? '⏪ Rollback ON' : 'Rollback OFF'}
        </button>
      </div>
    </div>
  )
}

export default GamePreview
