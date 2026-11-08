import React from 'react'

// 背景の幾何形状（ノード群・接続線・トーラス結び目＝蛇/ひも・ピンクのコア・光輪・粒子700個）を
// 全廃し、「光と余白」だけを残した層。
//
// 動きを消したのではなく、動きの担い手を変えている。装飾の周回運動ではなく、
// シーン到達に応じて光そのものが移動する＝スクロールが場面転換になる形にした。
// Three.js / WebGL / requestAnimationFrame は不要になったため使わない。
//
// 仕様: docs/working_ats/2026-08/lp_character_evolution_asset_spec.md §2 / §2.5
const SCENE_LIGHTS = [
  { x: '50%', y: '34%', key: '#49cfff', fill: '#1b6ea8' },
  { x: '68%', y: '42%', key: '#5cd8ff', fill: '#245f9c' },
  { x: '32%', y: '52%', key: '#7f9bff', fill: '#2c4f9e' },
  { x: '58%', y: '30%', key: '#54e3c0', fill: '#1f7a76' },
  { x: '38%', y: '62%', key: '#9a7bff', fill: '#4b3a9e' },
  { x: '72%', y: '58%', key: '#ff8f6b', fill: '#a1436a' },
  { x: '50%', y: '46%', key: '#ff5f96', fill: '#ff286c' },
]

export default function GrowthCanvas({ mode, journeyIndex = -1 }) {
  const chapter = Math.min(SCENE_LIGHTS.length - 1, Math.max(0, journeyIndex))
  const light = SCENE_LIGHTS[chapter]
  const style = {
    '--glow-x': light.x,
    '--glow-y': light.y,
    '--glow-key': light.key,
    '--glow-fill': light.fill,
  }

  return (
    <div
      className="growth-canvas growth-light-layer"
      data-mode={mode}
      data-scene={chapter}
      style={style}
      aria-hidden="true"
    >
      <i className="growth-light is-key" />
      <i className="growth-light is-fill" />
      <i className="growth-light is-horizon" />
    </div>
  )
}
