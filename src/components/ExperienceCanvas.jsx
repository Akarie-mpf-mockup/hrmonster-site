import { useEffect, useRef } from 'react'

import { SCENES } from '../data/scenes'

export default function ExperienceCanvas({ activeScene, reducedMotion, onFallback }) {
  const hostRef = useRef(null)
  const stateRef = useRef({ activeScene, reducedMotion })

  useEffect(() => {
    stateRef.current = { activeScene, reducedMotion }
  }, [activeScene, reducedMotion])

  useEffect(() => {
    let disposed = false
    let frameId = 0
    let cleanup = () => {}

    async function mountScene() {
      try {
        const THREE = await import('three')
        if (disposed || !hostRef.current) return

        const host = hostRef.current
        const mobile = window.innerWidth < 768
        const renderer = new THREE.WebGLRenderer({
          alpha: true,
          antialias: !mobile && !stateRef.current.reducedMotion,
          powerPreference: 'high-performance',
        })
        renderer.setPixelRatio(
          Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.75),
        )
        renderer.setClearColor(0x071413, 0)
        renderer.outputColorSpace = THREE.SRGBColorSpace
        renderer.domElement.setAttribute('aria-hidden', 'true')
        host.appendChild(renderer.domElement)

        const scene = new THREE.Scene()
        const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100)
        camera.position.set(0, 0, 10)

        scene.add(new THREE.AmbientLight(0xa7d9cd, 1.4))
        const key = new THREE.DirectionalLight(0xffa886, 3.2)
        key.position.set(4, 6, 8)
        scene.add(key)
        const glow = new THREE.PointLight(0x66d6c1, 10, 18)
        glow.position.set(-3, 1, 4)
        scene.add(glow)

        const resources = []
        const nodes = SCENES.map((item, index) => {
          const geometry = new THREE.IcosahedronGeometry(index === 6 ? 0.52 : 0.34, 1)
          const material = new THREE.MeshStandardMaterial({
            color: new THREE.Color(item.accent),
            emissive: new THREE.Color(item.accent),
            emissiveIntensity: 0.35,
            roughness: 0.34,
            metalness: 0.08,
          })
          resources.push(geometry, material)
          const mesh = new THREE.Mesh(geometry, material)
          const angle = index * 0.72 - 2.1
          mesh.position.set(Math.cos(angle) * 3.7, 2.25 - index * 0.7, Math.sin(angle) * 1.4)
          scene.add(mesh)
          return mesh
        })

        const linePoints = nodes.map((node) => node.position.clone())
        const lineGeometry = new THREE.BufferGeometry().setFromPoints(linePoints)
        const lineMaterial = new THREE.LineBasicMaterial({ color: 0x5b8e85, transparent: true, opacity: 0.52 })
        resources.push(lineGeometry, lineMaterial)
        scene.add(new THREE.Line(lineGeometry, lineMaterial))

        const cardGeometry = new THREE.PlaneGeometry(1.45, 0.82)
        const cardMaterial = new THREE.MeshStandardMaterial({
          color: 0xf3eadf,
          emissive: 0x493e36,
          emissiveIntensity: 0.14,
          side: THREE.DoubleSide,
        })
        resources.push(cardGeometry, cardMaterial)
        const card = new THREE.Mesh(cardGeometry, cardMaterial)
        scene.add(card)

        const particleCount = stateRef.current.reducedMotion ? 80 : mobile ? 180 : 420
        const particlePositions = new Float32Array(particleCount * 3)
        for (let index = 0; index < particleCount; index += 1) {
          particlePositions[index * 3] = (Math.random() - 0.5) * 14
          particlePositions[index * 3 + 1] = (Math.random() - 0.5) * 10
          particlePositions[index * 3 + 2] = (Math.random() - 0.5) * 8
        }
        const particleGeometry = new THREE.BufferGeometry()
        particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3))
        const particleMaterial = new THREE.PointsMaterial({
          color: 0xb7ddd5,
          size: 0.025,
          transparent: true,
          opacity: 0.48,
        })
        resources.push(particleGeometry, particleMaterial)
        const particles = new THREE.Points(particleGeometry, particleMaterial)
        scene.add(particles)

        const pointer = { x: 0, y: 0 }
        const resize = () => {
          if (!host.clientWidth || !host.clientHeight) return
          camera.aspect = host.clientWidth / host.clientHeight
          camera.updateProjectionMatrix()
          renderer.setSize(host.clientWidth, host.clientHeight, false)
          if (stateRef.current.reducedMotion) renderer.render(scene, camera)
        }
        const point = (event) => {
          pointer.x = event.clientX / window.innerWidth - 0.5
          pointer.y = event.clientY / window.innerHeight - 0.5
        }

        let previous = performance.now()
        const render = (now) => {
          if (disposed) return
          const elapsed = Math.min((now - previous) / 1000, 0.05)
          previous = now
          const target = stateRef.current.activeScene

          nodes.forEach((node, index) => {
            const selected = index === target
            const scale = selected ? 1.7 : 1
            const nextScale = node.scale.x + (scale - node.scale.x) * 0.08
            node.scale.setScalar(nextScale)
            node.material.emissiveIntensity += ((selected ? 1.5 : 0.28) - node.material.emissiveIntensity) * 0.08
            if (!stateRef.current.reducedMotion) node.rotation.y += elapsed * (selected ? 0.75 : 0.18)
          })

          card.position.lerp(nodes[target].position, 0.055)
          card.position.z += 0.035
          camera.position.x += ((target - 3) * 0.22 + pointer.x * 0.24 - camera.position.x) * 0.025
          camera.position.y += ((2.1 - target * 0.56) - pointer.y * 0.18 - camera.position.y) * 0.025
          camera.lookAt(0, 0, 0)
          if (!stateRef.current.reducedMotion) particles.rotation.y += elapsed * 0.025
          renderer.render(scene, camera)

          if (!stateRef.current.reducedMotion && !document.hidden) {
            frameId = requestAnimationFrame(render)
          }
        }

        const visibility = () => {
          cancelAnimationFrame(frameId)
          if (!document.hidden && !stateRef.current.reducedMotion) {
            previous = performance.now()
            frameId = requestAnimationFrame(render)
          }
        }

        resize()
        window.addEventListener('resize', resize)
        window.addEventListener('pointermove', point, { passive: true })
        document.addEventListener('visibilitychange', visibility)
        frameId = requestAnimationFrame(render)

        cleanup = () => {
          cancelAnimationFrame(frameId)
          window.removeEventListener('resize', resize)
          window.removeEventListener('pointermove', point)
          document.removeEventListener('visibilitychange', visibility)
          resources.forEach((resource) => resource.dispose())
          renderer.dispose()
          if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement)
        }
      } catch (error) {
        if (!disposed) onFallback(error)
      }
    }

    mountScene()
    return () => {
      disposed = true
      cancelAnimationFrame(frameId)
      cleanup()
    }
  }, [onFallback, reducedMotion])

  return <div className="experience-canvas" ref={hostRef} aria-hidden="true" />
}
