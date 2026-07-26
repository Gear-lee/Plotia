export const CHARACTER_PRESETS = []

export const BACKGROUND_PRESETS = []

export function getPresetById(id) {
  return CHARACTER_PRESETS.find((p) => p.id === id) || null
}
