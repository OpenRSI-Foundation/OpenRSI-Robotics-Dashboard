// Orthographic view of a stack of turning rings. The video panels stay real DOM
// buttons; the drawing shares their radius, elevation and angle.
import { position } from './catalog'
import { makeEngravings, pitch, expanded, projection, inclination } from './engraving'

export { crown, foot } from './engraving'
export const lengthOf = (n: number) => (n - 1) * pitch + expanded
const vertical = Math.cos(inclination)
const reduced = '(prefers-reduced-motion: reduce)'

type Ring = {
  id: string
  node: HTMLElement
  angle: number
  target: number
  open: number
  front: number
}
export function makePillar(
  stage: HTMLDivElement,
  rotor: HTMLDivElement,
  onTurn: (fronts: Record<string, number>) => void,
) {
  let rings: Ring[] = []
  let selected = ''
  let moving = false,
    visible = false,
    dragging = false
  let waitUntil = 0,
    last = 0,
    elapsed = 0,
    frame = 0,
    pulse = 0
  let resumeTimer = 0
  let dirty = true
  let aligned = 0
  const quiet = matchMedia(reduced)
  const art = makeEngravings(stage, wake)
  function wake() {
    if (resumeTimer) {
      window.clearTimeout(resumeTimer)
      resumeTimer = 0
    }
    if (!frame) frame = requestAnimationFrame(paint)
  }
  const observer = new ResizeObserver(() => {
    dirty = true
    wake()
  })
  observer.observe(stage)

  function paint(now: number) {
    frame = 0
    if (!rings.length) return
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
    last = now
    const sail = moving && !dragging && now >= waitUntil
    const immediate = !visible || quiet.matches
    const ease = immediate ? 1 : 1 - Math.exp(-dt * 10)
    let settling = false,
      changed = false,
      reflow = dirty
    const height = lengthOf(rings.length)
    if (dirty) art.size(height, stage.clientWidth)
    if (sail) elapsed += dt
    // Every twelve seconds the ten reels meet on the same meridian.
    const next = aligned + dt / 12
    const travel = (x: number) => x - (0.58 * Math.sin(x * Math.PI * 2)) / (Math.PI * 2)
    const delta = travel(next) - travel(aligned)
    if (sail) aligned = next % 1
    pulse = immediate ? 0 : Math.max(0, pulse - dt * 1.28)
    rotor.classList.toggle('sailing', sail || dragging)
    for (const [i, ring] of rings.entries()) {
      const active = ring.id === selected
      const open = Number(active)
      if (open !== ring.open) reflow = true
      ring.open += (open - ring.open) * ease
      if (Math.abs(open - ring.open) < 0.002) ring.open = open
      else settling = true
      if (sail) {
        const steps = active ? 6 : (i % 2 ? -1 : 1) * (2 + (i % 3))
        ring.angle += delta * steps
        ring.target = ring.angle
      } else if (!dragging) {
        ring.angle += (ring.target - ring.angle) * ease
        if (Math.abs(ring.target - ring.angle) < 0.001) ring.angle = ring.target
        else settling = true
      }
      const front = position(Math.round(ring.angle))
      if (ring.front !== front || dirty) changed = true
      ring.front = front
    }
    const focus = rings.findIndex((r) => r.id === selected)
    const wheel = rings[focus]
    rotor.style.transform = 'rotateY(' + -36 * wheel.angle + 'deg)'
    if (changed) onTurn(Object.fromEntries(rings.map((r) => [r.id, r.front])))
    art.begin(elapsed, pulse, rings.length)
    let y = 0
    for (const [i, r] of rings.entries()) {
      const h = pitch + (expanded - pitch) * r.open
      const shape = projection(i, rings.length, focus, r.open, elapsed, pulse)
      const { x, rad, gap, slope, lift } = shape
      const s = rad / 480
      if (reflow) {
        r.node.style.height = (h - 2 * gap) / vertical / 10 + 'cqw'
        r.node.style.setProperty('--y', (y + gap - lift) / vertical / 10 + 'cqw')
      }
      r.node.style.transform =
        // Undo the carrier rotation before placing the off-axis ring.
        `rotateY(${wheel.angle * 36}deg) translate3d(${x / 10}cqw,var(--y),0) ` +
        `skewY(${Math.atan(slope / vertical)}rad) rotateY(${-r.angle * 36}deg) scale3d(${s},1,${s})`
      art.ring(i, r.id, y, h, shape, r.angle, r.open)
      y += h
    }
    dirty = false
    if (visible && (sail || settling || pulse > 0)) wake()
    else {
      last = 0
      // Nothing changes during the pause after a manual selection.
      if (moving && !dragging) resumeTimer = window.setTimeout(wake, Math.max(1, waitUntil - now))
    }
  }
  return {
    layout(ids: string[], id: string) {
      const list = rotor.querySelectorAll<HTMLElement>('.orbit-row')
      const resized = rings.length !== ids.length || ids.some((key, i) => rings[i]?.id !== key)
      rings = ids.map((key, i) => {
        const saved = rings.find((r) => r.id === key)
        return {
          id: key,
          node: list[i],
          angle: saved?.angle ?? 4,
          target: saved?.target ?? 4,
          front: -1,
          open: resized ? Number(key === id) : saved!.open,
        }
      })
      if (selected && selected !== id) pulse = 1
      if (resized) art.film.load(ids)
      selected = id
      dirty = true
      wake()
    },
    playback(inView: boolean, run: boolean) {
      visible = inView
      moving = inView && run
      wake()
    },
    target() {
      return rings.find((r) => r.id === selected)?.target ?? 4
    },
    angle(id = selected) {
      return rings.find((r) => r.id === id)?.angle ?? 4
    },
    drag(id: string, value: number) {
      dragging = true
      const r = rings.find((r) => r.id === id)
      if (r) r.target = r.angle = value
      wake()
    },
    dock(id = selected, target?: number, wait = 3700) {
      dragging = false
      aligned = 0
      waitUntil = performance.now() + wait
      for (const ring of rings)
        ring.target = ring.id === id && target !== undefined ? target : Math.round(ring.angle)
      pulse = 1
      wake()
    },
    resume() {
      waitUntil = 0
      wake()
    },
    destroy() {
      window.clearTimeout(resumeTimer)
      cancelAnimationFrame(frame)
      observer.disconnect()
      art.film.dispose()
    },
  }
}
