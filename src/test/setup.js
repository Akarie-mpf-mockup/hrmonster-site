import '@testing-library/jest-dom/vitest'
import { beforeEach } from 'vitest'

import { resetLpTracking } from '../analytics'

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  }),
})

window.HTMLElement.prototype.scrollIntoView = () => {}

// 計測の状態はモジュールスコープに持つため、テスト間で持ち越すと
// 「lp_view は最初のテストでしか積まれない」形の順序依存を生む。
beforeEach(() => {
  globalThis.dataLayer = []
  resetLpTracking()
})

// jsdom は IntersectionObserver を実装しない。ポリフィルを置かないと
// シーン到達・進化段階・シーン遷移の経路が一度も実行されないまま緑になる。
// 実際の交差判定はしない（レイアウトが無いため）が、
// 「observe された対象を任意に交差させられる」最小実装を入れて、
// 到達経路をテストから駆動できるようにする。
class TestIntersectionObserver {
  constructor(callback, options) {
    this.callback = callback
    this.options = options
    this.targets = new Set()
    TestIntersectionObserver.instances.push(this)
  }

  observe(target) {
    this.targets.add(target)
  }

  unobserve(target) {
    this.targets.delete(target)
  }

  disconnect() {
    this.targets.clear()
  }

  // テストから明示的に交差を起こす
  trigger(entries) {
    this.callback(entries, this)
  }
}

TestIntersectionObserver.instances = []

globalThis.IntersectionObserver = TestIntersectionObserver
window.IntersectionObserver = TestIntersectionObserver

beforeEach(() => {
  TestIntersectionObserver.instances.length = 0
})
