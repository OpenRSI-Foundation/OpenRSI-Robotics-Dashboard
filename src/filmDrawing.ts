import { media } from './archive'

// Two-dimensional ink treatment for the receding side of each film strip.
// This touches only the gallery thumbnails. Original recordings stay intact.
function trace(source: HTMLImageElement) {
  const sheet = document.createElement('canvas')
  const w = (sheet.width = 2400),
    h = (sheet.height = 150)
  const ctx = sheet.getContext('2d')!
  ctx.drawImage(source, 0, 0, w, h)
  const pixels = ctx.getImageData(0, 0, w, h)
  const data = pixels.data
  const lum = new Uint8Array(w * h)
  for (let j = 0; j < lum.length; j++)
    lum[j] = (data[j * 4] * 3 + data[j * 4 + 1] * 6 + data[j * 4 + 2]) / 10
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const j = y * w + x
      const dark = 1 - lum[j] / 255
      const weight = Math.abs(lum[j - 1] - lum[j + 1]) + Math.abs(lum[j - w] - lum[j + w])
      const hatch = (x + y) % 6 < 2 ? 0.22 : 0
      const ink = Math.min(
        1,
        weight / 88 + dark * (0.26 + hatch * 1.48) + (x % 24 === 0 || y % 24 === 0 ? 0.115 : 0),
      )
      data[j * 4] = 247 - 226 * ink
      data[j * 4 + 1] = 251 - 198 * ink
      data[j * 4 + 2] = 255 - 169 * ink
    }
  }
  ctx.putImageData(pixels, 0, 0)
  return sheet
}

export function filmDrawing(wake: () => void) {
  const strips = new Map<string, HTMLCanvasElement>()
  let alive = true
  const queue: string[] = []
  const requested = new Set<string>()
  let loading = false
  function next() {
    loading = false
    if (!alive || !queue.length) return
    loading = true
    const id = queue.shift()!
    const source = new Image()
    source.onload = () => {
      if (!alive) return
      try {
        strips.set(id, trace(source))
        wake()
      } catch {
        // Some file:// viewers forbid canvas reads. Keep the unmodified film.
      }
      requestAnimationFrame(next)
    }
    source.onerror = next
    source.src = media(id + '-strip')
  }
  return {
    load(ids: string[]) {
      for (const id of ids)
        if (!requested.has(id)) {
          requested.add(id)
          queue.push(id)
        }
      if (!loading) next()
    },
    dispose() {
      alive = false
      strips.clear()
    },
    draw(
      c: CanvasRenderingContext2D,
      id: string,
      turn: number,
      y: number,
      h: number,
      r: number,
      depth: number,
      open: number,
    ) {
      const sheet = strips.get(id)
      if (!sheet) return
      const step = Math.PI / 25
      const mid = turn * 5 + 2
      const start = Math.ceil(mid + 1)
      const length = 2 * r * Math.tan(step / 2)
      c.save()
      for (let n = start; n <= mid + 12.5; n++) {
        const a = (n - mid) * step
        const t = ((n % 50) + 50) % 50
        const x = Math.sin(a),
          z = Math.cos(a)
        const left = t % 5 === 0 ? 0.115 : 0
        const right = t % 5 === 4 ? 0.115 : 0
        const fade = Math.max(0, Math.min(1, (x - 0.21 - open * 0.06) / 0.45))
        c.globalAlpha = fade * fade * (3 - 2 * fade) * 0.98
        c.save()
        c.translate(r * x, y + h / 2 + depth * r * z)
        c.transform(z, -depth * x, 0, 1, 0, 0)
        c.drawImage(
          sheet,
          48 * (t + left),
          75 - (h * 75) / 170,
          48 * (1 - left - right),
          (h * 150) / 170,
          length * (left - 0.5),
          -h / 2,
          length * (1 - left - right) + 0.45,
          h,
        )
        c.restore()
      }
      c.restore()
    },
  }
}
