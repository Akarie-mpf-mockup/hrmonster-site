const PII_KEYS = new Set(['name', 'person_name', 'email', 'business_email', 'tel', 'phone', 'company_name'])

export function trackLpEvent(event, parameters = {}) {
  const safe = Object.fromEntries(
    Object.entries(parameters).filter(([key]) => !PII_KEYS.has(key.toLowerCase())),
  )
  globalThis.dataLayer = globalThis.dataLayer || []
  globalThis.dataLayer.push({ event, ...safe })
}

// 上部ファネルの計測。
// これまでの計測イベントは資料請求フォーム以降に閉じており、ヒーロー到達数・離脱地点・
// CTA別クリックが取れていなかった。LPを大きく変える前に、良くなったか悪くなったかを
// 判定できる状態を作るための最小セット。
// 仕様: docs/working_ats/2026-08/lp_character_evolution_asset_spec.md §5 (9)(11)

const reachedScenes = new Set()
let viewReported = false
let exitReported = false
let deepestScene = { id: null, index: -1 }

// 到達済みシーンの最大インデックス。離脱地点の集計に使う。
export function getDeepestScene() {
  return { ...deepestScene }
}

export function trackLpView(parameters = {}) {
  if (viewReported) return false
  viewReported = true
  trackLpEvent('lp_view', parameters)
  return true
}

// 同じシーンを何度も往復しても1回だけ送る（滞在ではなく到達の計測）。
export function trackSceneReached(sceneId, sceneIndex, parameters = {}) {
  // index が欠けたセクションを黙って送ると、deepestScene が更新されないまま
  // イベントだけ届く（GTM 側では null）という気づきにくい壊れ方をする。
  if (!sceneId || !Number.isFinite(sceneIndex) || reachedScenes.has(sceneId)) return false
  reachedScenes.add(sceneId)
  if (sceneIndex > deepestScene.index) deepestScene = { id: sceneId, index: sceneIndex }
  trackLpEvent('lp_scene_reached', { scene_id: sceneId, scene_index: sceneIndex, ...parameters })
  return true
}

export function trackCtaClick(ctaId, parameters = {}) {
  trackLpEvent('lp_cta_clicked', { cta_id: ctaId, ...parameters })
}

export function trackStageChanged(stage, parameters = {}) {
  trackLpEvent('lp_character_stage_changed', { stage, ...parameters })
}

// 離脱時に「どこまで見たか」を1回だけ送る。
// visibilitychange と pagehide の両方を購読するのは、モバイル Safari が
// unload を発火しないケースがあるため。二重送信は exitReported で防ぐ。
export function reportLpExit() {
  if (exitReported) return false
  exitReported = true
  trackLpEvent('lp_exit', {
    deepest_scene_id: deepestScene.id,
    deepest_scene_index: deepestScene.index,
    scenes_reached: reachedScenes.size,
  })
  return true
}

export function startLpExitTracking() {
  // 戻ってきたら再び計測対象に戻す。
  // 1回だけに固定すると、タブを離れて戻って更に読み進めた訪問者の到達最深部が
  // 「離れた時点」で確定してしまい、離脱地点の分布が構造的に浅い側へ歪む。
  const onHide = () => {
    if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
      exitReported = false
      return
    }
    reportLpExit()
  }
  const onPageHide = () => reportLpExit()
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onHide)
  if (typeof window !== 'undefined') window.addEventListener('pagehide', onPageHide)
  return () => {
    if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onHide)
    if (typeof window !== 'undefined') window.removeEventListener('pagehide', onPageHide)
  }
}

// テスト用。計測状態はモジュールスコープに持つため、テスト間で明示的に初期化する。
export function resetLpTracking() {
  reachedScenes.clear()
  viewReported = false
  exitReported = false
  deepestScene = { id: null, index: -1 }
}
