import React, { useEffect, useRef, useState } from 'react'

import { trackLpEvent } from '../analytics'
import {
  FALLBACK_CHARACTER_FILE,
  NEXT_SILHOUETTE_FILE,
  characterFrameFile,
  clampStage,
} from './characterStages'

const IDLE_SWAP_MS = 2600
const REACT_HOLD_MS = 1500

function assetUrl(file) {
  return `${import.meta.env.BASE_URL}${file}`
}

// 進化するキャラクター。待機2枚の交互表示で「生きている」感を出し、
// 段階が上がった時／そのシーンに到達した時に react ポーズへ切り替える（躍動感の核）。
//
// 素材（13枚のWebP）が未着の環境では、最初の読み込み失敗をもって現行PNGへ
// 丸ごとフォールバックする。無音で崩れた見た目にはしない。
// 仕様: docs/working_ats/2026-08/lp_character_evolution_asset_spec.md §4.2 / §5 (7)(8)
export default function EvolvingCharacter({
  stage = 1,
  level = null,
  alt = '',
  showNext = false,
  className = '',
  active = false,
  reactionSignal = 0,
}) {
  const safeStage = clampStage(stage)
  const [breathing, setBreathing] = useState(false)
  const [reacting, setReacting] = useState(false)
  const [assetsMissing, setAssetsMissing] = useState(false)
  const previousStage = useRef(safeStage)
  const wasActive = useRef(active)
  const previousReactionSignal = useRef(reactionSignal)

  const reduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (reduced || assetsMissing) return undefined
    const timer = window.setInterval(() => setBreathing((value) => !value), IDLE_SWAP_MS)
    return () => window.clearInterval(timer)
  }, [reduced, assetsMissing])

  // react（何かを覚えた瞬間の姿）を出す契機は2つある。
  //
  //   1. 同一インスタンスの stage が上がった時
  //   2. そのシーンに到達した時（active が false → true）
  //
  // 実際の使い方はシーンごとに独立したインスタンスで、各 stage は index から
  // 導出された定数になる。したがって 1 だけでは永久に発火せず、react ポーズは
  // 表示経路を持たない。到達を契機に加えることで、シーンごとの
  // 「覚えた瞬間」が実際に描画される。
  useEffect(() => {
    const stageRose = previousStage.current !== safeStage
    const becameActive = active && !wasActive.current
    const wasRequested = reactionSignal !== previousReactionSignal.current
    previousStage.current = safeStage
    wasActive.current = active
    previousReactionSignal.current = reactionSignal
    if (!stageRose && !becameActive && !wasRequested) return undefined
    if (reduced) return undefined
    setReacting(true)
    const timer = window.setTimeout(() => setReacting(false), REACT_HOLD_MS)
    return () => window.clearTimeout(timer)
  }, [safeStage, active, reactionSignal, reduced])

  // 素材未着でフォールバックしたことを1度だけ知らせる。
  // 無音で現行PNGへ縮退すると「刷新が視覚的に起きていない」という最大の失敗モードが
  // 計測にも記録にも残らない（LL #0211 / #0269 と同クラス）。
  const fallbackReported = useRef(false)
  const reportFallback = (file) => {
    setAssetsMissing(true)
    if (fallbackReported.current) return
    fallbackReported.current = true
    trackLpEvent('lp_character_assets_missing', { stage: safeStage, requested_file: file })
  }

  const pose = reacting ? 'react' : breathing ? 'idle-b' : 'idle-a'
  const source = assetsMissing
    ? assetUrl(FALLBACK_CHARACTER_FILE)
    : assetUrl(characterFrameFile(safeStage, pose))

  return (
    <div
      className={`evolving-character ${reacting ? 'is-reacting' : ''} ${className}`.trim()}
      data-stage={safeStage}
      data-pose={assetsMissing ? 'fallback' : pose}
    >
      <img
        src={source}
        alt={alt}
        onError={() => reportFallback(characterFrameFile(safeStage, pose))}
      />
      {showNext && !assetsMissing && (
        <img
          className="evolving-character-next"
          src={assetUrl(NEXT_SILHOUETTE_FILE)}
          alt=""
          aria-hidden="true"
          onError={() => reportFallback(NEXT_SILHOUETTE_FILE)}
        />
      )}
      {Number.isFinite(level) && (
        <strong className="evolving-character-level">LEVEL {String(level).padStart(2, '0')}</strong>
      )}
    </div>
  )
}
