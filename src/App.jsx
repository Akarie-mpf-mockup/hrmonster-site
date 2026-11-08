import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'

import { EXPERIENCE_CTA, SCENES, getAdjacentSceneIndex } from './data/scenes'
import usePrefersReducedMotion from './hooks/usePrefersReducedMotion'

const ExperienceCanvas = lazy(() => import('./components/ExperienceCanvas'))

const INTERACTIVE = 'a, button, input, textarea, select, [contenteditable="true"]'

function isInteractiveTarget(target) {
  return target instanceof Element && target.closest(INTERACTIVE) !== null
}

export default function App() {
  const [activeScene, setActiveScene] = useState(0)
  const [webglFallback, setWebglFallback] = useState(false)
  const sectionRefs = useRef([])
  const reducedMotion = usePrefersReducedMotion()
  const handleWebglFallback = useCallback(() => setWebglFallback(true), [])

  const goToScene = useCallback(
    (index) => {
      const next = Math.min(SCENES.length - 1, Math.max(0, index))
      setActiveScene(next)
      const section = sectionRefs.current[next]
      if (section && typeof section.scrollIntoView === 'function') {
        section.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' })
      }
    },
    [reducedMotion],
  )

  useEffect(() => {
    const keydown = (event) => {
      if (isInteractiveTarget(event.target)) return
      const forward = ['ArrowDown', 'PageDown', ' '].includes(event.key)
      const backward = ['ArrowUp', 'PageUp'].includes(event.key)
      if (!forward && !backward) return
      event.preventDefault()
      setActiveScene((current) => {
        const next = getAdjacentSceneIndex(current, forward ? 1 : -1)
        const section = sectionRefs.current[next]
        if (section && typeof section.scrollIntoView === 'function') {
          section.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' })
        }
        return next
      })
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [reducedMotion])

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible) setActiveScene(Number(visible.target.dataset.sceneIndex))
      },
      { rootMargin: '-32% 0px -32% 0px', threshold: [0.2, 0.5, 0.8] },
    )
    sectionRefs.current.forEach((section) => section && observer.observe(section))
    return () => observer.disconnect()
  }, [])

  const current = SCENES[activeScene]

  return (
    <div className={`working-ats ${webglFallback ? 'is-fallback' : ''}`}>
      <a className="skip-link" href="#working-ats-story">物語へ移動</a>
      <header className="site-header">
        <a className="brand" href="/" aria-label="HRモンスター トップへ">
          <span className="brand-mark" aria-hidden="true">M</span>
          <span>HR MONSTER</span>
        </a>
        <a className="header-cta" href={EXPERIENCE_CTA.href}>{EXPERIENCE_CTA.label}</a>
      </header>

      <Suspense fallback={null}>
        {!webglFallback && (
          <ExperienceCanvas
            activeScene={activeScene}
            reducedMotion={reducedMotion}
            onFallback={handleWebglFallback}
          />
        )}
      </Suspense>

      <div className="ambient-grid" aria-hidden="true" />

      <aside className="system-status" aria-label="現在の処理状況">
        <span className="status-light" aria-hidden="true" />
        <span>WORKING</span>
        <time>24 / 365</time>
      </aside>

      <nav className="scene-nav" aria-label="仕事の流れ">
        {SCENES.map((scene, index) => (
          <button
            key={scene.id}
            type="button"
            aria-current={activeScene === index ? 'step' : undefined}
            aria-label={`${String(scene.index).padStart(2, '0')} ${scene.title}`}
            onClick={() => goToScene(index)}
          >
            <span>{String(scene.index).padStart(2, '0')}</span>
            <i aria-hidden="true" />
          </button>
        ))}
      </nav>

      <main id="working-ats-story">
        <section className="hero" aria-labelledby="hero-title">
          <p className="hero-kicker">THE ATS THAT ACTUALLY WORKS</p>
          <h1 id="hero-title">ATSは、管理するものから、<em>はたらくものへ。</em></h1>
          <p className="hero-lead">応募が届いた瞬間から、連絡、会話、面接調整まで。採用業務を、画面の中のロボ社員が進めます。</p>
          <div className="hero-actions">
            <a className="primary-cta" href={EXPERIENCE_CTA.href}>{EXPERIENCE_CTA.label}<span aria-hidden="true">↗</span></a>
            <button type="button" className="story-link" onClick={() => goToScene(0)}>仕組みを見る<span aria-hidden="true">↓</span></button>
          </div>
          <div className="scroll-cue" aria-hidden="true"><span />SCROLL TO START</div>
        </section>

        <div className="scene-stack">
          {SCENES.map((scene, index) => (
            <section
              className={`story-scene ${activeScene === index ? 'is-active' : ''}`}
              id={`scene-${scene.id}`}
              key={scene.id}
              data-scene-index={index}
              ref={(element) => { sectionRefs.current[index] = element }}
              aria-labelledby={`scene-title-${scene.id}`}
            >
              <div className="scene-number" aria-hidden="true">{String(scene.index).padStart(2, '0')}</div>
              <div className="scene-copy">
                <p className="scene-eyebrow">{scene.eyebrow}</p>
                <h2 id={`scene-title-${scene.id}`}>{scene.title}</h2>
                <p>{scene.description}</p>
                <div className="scene-metric">
                  <strong>{scene.metric.value}</strong>
                  <span>{scene.metric.label}</span>
                </div>
              </div>
              <div className="work-card" style={{ '--scene-accent': scene.accent }}>
                <span className="work-card-label">HR MONSTER / TASK {String(scene.index).padStart(2, '0')}</span>
                <strong>{scene.job}</strong>
                <div className="work-progress"><i /></div>
                <span className="work-done">{scene.status.toUpperCase()}</span>
              </div>
            </section>
          ))}
        </div>

        <section className="final-cta" aria-labelledby="final-title">
          <p>THE NIGHT SHIFT IS ALREADY COVERED.</p>
          <h2 id="final-title">明日の採用を、<br />今夜のうちに進める。</h2>
          <p>人が判断と対話に集中できるように。定型業務は、はたらくATSへ。</p>
          <a className="primary-cta" href={EXPERIENCE_CTA.href}>{EXPERIENCE_CTA.label}<span aria-hidden="true">↗</span></a>
        </section>
      </main>

      <div className="live-announcement" aria-live="polite" aria-atomic="true">
        {current.title}。{current.job}
      </div>
    </div>
  )
}
