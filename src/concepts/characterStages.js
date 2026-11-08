// キャラクターの進化段階と差分フレームの定義。
// 素材の命名規則は発注書と一対一で対応させる（実装側が機械的に読み込むため）。
// 仕様: docs/working_ats/2026-08/lp_character_evolution_asset_spec.md §4.2 / §4.3 / §5

export const CHARACTER_STAGE_COUNT = 4
export const CHARACTER_POSES = ['idle-a', 'idle-b', 'react']

// 素材が届くまでの暫定表示。現行キャラクターをそのまま出す。
export const FALLBACK_CHARACTER_FILE = 'babym_on_robottte.png'
export const NEXT_SILHOUETTE_FILE = 'character-next-silhouette.webp'

export function clampStage(stage) {
  if (!Number.isFinite(stage)) return 1
  return Math.min(CHARACTER_STAGE_COUNT, Math.max(1, Math.round(stage)))
}

export function characterFrameFile(stage, pose) {
  const safePose = CHARACTER_POSES.includes(pose) ? pose : CHARACTER_POSES[0]
  return `character-stage${clampStage(stage)}-${safePose}.webp`
}

// 章（7シーン）を進化4段階へ写す。
// スクロール率ではなくシーン到達で決めるため、ページが短くても段階は必ず進む（R-3 対策）。
export function stageForJourneyIndex(journeyIndex) {
  if (!Number.isFinite(journeyIndex) || journeyIndex < 0) return 1
  if (journeyIndex <= 1) return 1
  if (journeyIndex <= 3) return 2
  if (journeyIndex <= 5) return 3
  return CHARACTER_STAGE_COUNT
}

export function allCharacterFiles() {
  const files = []
  for (let stage = 1; stage <= CHARACTER_STAGE_COUNT; stage += 1) {
    CHARACTER_POSES.forEach((pose) => files.push(characterFrameFile(stage, pose)))
  }
  files.push(NEXT_SILHOUETTE_FILE)
  return files
}
