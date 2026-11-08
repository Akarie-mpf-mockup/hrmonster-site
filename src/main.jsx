import React from 'react'
import ReactDOM from 'react-dom/client'

import ConceptLab from './concepts/ConceptLab'
import './styles.css'
import './concepts/concept-lab.css'
import './concepts/growth-light.css'
import './concepts/evolving-character.css'
import './concepts/scene-transition.css'
import './concepts/skill-pop.css'
import './concepts/living-workspace.css'
import './concepts/customer-stories.css'
import './concepts/document-request.css'
import './concepts/site-sections.css'
import './concepts/skill-store.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ConceptLab />
  </React.StrictMode>,
)

const bootScreen = document.querySelector('.hrm-boot')
const bootImageTimeout = 1200
const hatchKeyFrameIndexes = [0, 1]
const hatchFrameHolds = [560, 850]
const hatchCrossfadeDuration = 90

if (bootScreen) {
  const playBootHatch = async () => {
    const bootImages = Array.from(bootScreen.querySelectorAll('.hrm-boot__frame'))
    const decoded = Promise.all(bootImages.map((image) => {
      if (image.complete || typeof image.decode !== 'function') return Promise.resolve()
      return image.decode().catch(() => undefined)
    }))
    const decodeTimeout = new Promise((resolve) => window.setTimeout(resolve, bootImageTimeout))

    await Promise.race([decoded, decodeTimeout])
    bootScreen.classList.add('is-hatching')
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const wait = (duration) => new Promise((resolve) => window.setTimeout(resolve, duration))

    if (prefersReducedMotion) {
      bootImages.forEach((image) => image.classList.remove('is-active'))
      bootImages.at(-1)?.classList.add('is-active')
      await wait(450)
    } else {
      const hatchFrames = hatchKeyFrameIndexes.map((index) => bootImages[index])
      for (let index = 1; index < hatchFrames.length; index += 1) {
        await wait(hatchFrameHolds[index - 1])
        hatchFrames[index - 1].classList.add('is-retiring')
        hatchFrames[index - 1].classList.remove('is-active')
        hatchFrames[index].classList.add('is-entering')
        hatchFrames[index].classList.add('is-active')
        await wait(hatchCrossfadeDuration)
      }
      await wait(hatchFrameHolds.at(-1))
    }

    bootScreen.classList.add('is-leaving')
    window.setTimeout(() => bootScreen.remove(), 340)
  }

  playBootHatch()
}
