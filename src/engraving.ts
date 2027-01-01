import { filmDrawing } from './filmDrawing'
// The dial shares the video cylinder's orthographic projection. Its guide lines
// extend the blue drafting marks and orange cube on the Real2Sim cover.
export const crown = 137,
  foot = 98,
  pitch = 88,
  expanded = 250
export const inclination = (8 * Math.PI) / 180
const pi = Math.PI,
  tau = 2 * pi,
  d = Math.sin(inclination)
const accent = '#ff5914'
type C = CanvasRenderingContext2D
type Paint = CanvasGradient | string

function line(c: C, points: number[], color: Paint, width = 1, fill = false) {
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
  if (fill) {
    c.fillStyle = color
    c.fill()
  } else {
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke()
  }
}
function oval(c: C, y: number, r: number, color: Paint, w = 1) {
  c.beginPath()
  c.ellipse(0, y, r, r * d, 0, 0, tau)
  if (!w) {
    c.fillStyle = color
    c.fill()
  } else {
    c.lineWidth = w
    c.strokeStyle = color
    c.stroke()
  }
}
function arc(c: C, y: number, r: number, color: Paint, w = 1, from = 0, to = pi) {
  c.beginPath()
  c.ellipse(0, y, r, r * d, 0, from, to)
  c.strokeStyle = color
  c.lineWidth = w
  c.stroke()
}
function glow(c: C, x: number, y: number, rx: number, ry: number, color: string) {
  c.save()
  c.translate(x, y)
  c.scale(rx, ry)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(-1, -1, 2, 2)
  c.restore()
}
function gradient(c: C, r: number, colors: string[]) {
  const g = c.createLinearGradient(-r, 0, r, 0)
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
  return g
}
function band(c: C, y: number, r: number, h: number, fill: Paint) {
  c.beginPath()
  c.ellipse(0, y, r, r * d, 0, pi, 0, true)
  c.ellipse(0, y + h, r, r * d, 0, 0, pi)
  c.closePath()
  c.fillStyle = fill
  c.fill()
}

function ticks(c: C, y: number, r: number, n: number, color: string, rot = 0) {
  c.beginPath()
  for (let j = 0; j < n; j++) {
    const a = (j / n) * tau + rot
    const x = Math.cos(a),
      v = Math.sin(a) * d
    const l = j % 10 === 0 ? 37 : j % 5 === 0 ? 24 : 13
    c.moveTo(x * r, y + v * r)
    c.lineTo(x * (r - l), y + v * (r - l))
  }
  c.lineWidth = 1.8
  c.strokeStyle = color
  c.stroke()
}

// A transparent 3D registration target. Draw the hidden edges first.
function cube(c: C, t: number) {
  const a = t * 0.42 + 0.05
  const corners = Array.from({ length: 4 }, (_, i) => {
    const b = a + (i * pi) / 2
    return [Math.cos(b) * 43, Math.sin(b) * 16 - 77]
  })
  const mark = '#fa5407'
  glow(c, 0, -18, 82, 13, '#f7752b52')
  for (let pass = 0; pass <= 1; pass++)
    corners.forEach(([x, y], i) => {
      const [u, v] = corners[(i + 1) % 4]
      if (Number(y + v > -154) !== pass) return
      const p = [x, y, u, v, u, v + 56, x, y + 56, x, y]
      line(c, p, pass ? '#ff761d72' : '#ff8e4128', 0, true)
      if (pass) {
        for (let j = 1; j < 8; j++) {
          const q = j / 8
          line(c, [x + (u - x) * q, y + (v - y) * q, u, v + 56 * (1 - q)], '#f36b186e', 1)
          line(c, [x, y + 56 * (1 - q), x + (u - x) * q, y + (v - y) * q + 56], '#f36b186e', 1)
        }
      }
      line(c, p, pass ? mark : '#ff87328c', pass ? 2 : 1.3)
    })
  line(c, corners.flat(), '#ff984134', 0, true)
}

// Hairline machining marks. The major marks coincide with frame centres.
function scale(c: C, y: number, r: number, turn: number, full: boolean) {
  const n = full ? 200 : 100
  for (let big = 0; big < 2; big++) {
    c.beginPath()
    for (let i = 0; i < n; i++) {
      if (Number(i % (n / 10) === 0) !== big) continue
      const a = tau * (i / n - turn / 10)
      const z = Math.cos(a)
      if (z < 0.07) continue
      const x = r * Math.sin(a),
        v = y + r * d * z
      const len = big ? (full ? 14 : 7) : i % 5 === 0 ? (full ? 9 : 5) : full ? 5 : 2
      c.moveTo(x, v)
      c.lineTo(x, v + len)
    }
    c.strokeStyle = big ? accent : full ? '#375571b0' : '#607f9c71'
    c.lineWidth = big ? 2.6 : 1.5
    c.stroke()
  }
}

// All positions use the same 1000-unit artboard as the live, clickable films.
export function projection(
  i: number,
  count: number,
  focus: number,
  open: number,
  time: number,
  pulse: number,
) {
  const u = count === 1 ? 0.5 : i / (count - 1)
  const strength = Math.min(1, (count - 1) / 6)
  const phase = u * tau
  const sway = Math.sin(phase - time * 0.24)
  // A selection sends a small radial wave out from the chosen film.
  const delay = (0.42 * Math.abs(i - focus)) / count
  const local = Math.min(1, Math.max(0, (1 - pulse - delay) / 0.58))
  const wave = Math.sin(pi * local) ** 2
  const x = (1 - open) * strength * (-65 * Math.sin(phase) + sway * 8 - wave * 10 * Math.sin(phase))
  const dr =
    366 - strength * 63 * Math.pow(Math.sin(pi * u), 2) + 7 * Math.cos(time * 0.31 - phase) + wave * 17
  const rad = dr + (432 - dr) * open
  const slope =
    strength * (1 - open) * 0.038 * Math.cos(phase + 0.5 * Math.sin(time * 0.32)) * Math.sin(pi * u)
  return { x, rad, slope, gap: 9 + 29 * open, lift: 11 * open }
}

// Lines turn through a shared aperture like threads crossing a loom.
function iris(c: C, r: number, t: number, pulse: number) {
  c.save()
  c.translate(0, -6)
  oval(c, 0, r + 20, '#2d659042', 1.1)
  oval(c, 0, r + 4, '#2d659079', 1.2)
  oval(c, 0, r - 4, '#ffffffeb', 0)
  const inner = 102 + 12 * Math.sin(0.45 * t) + 36 * Math.sin(pi * pulse)
  const twist = 1.07 + Math.sin(t * 0.39) * 0.25 - Math.sin(pi * pulse) * 0.75
  for (const sign of [1, -1]) {
    c.beginPath()
    for (let i = 0; i < 72; ++i) {
      const a = (i / 72) * tau + sign * t * 0.064
      const b = a + sign * twist
      c.moveTo(inner * Math.cos(b), inner * d * Math.sin(b))
      c.lineTo((r - 12) * Math.cos(a), (r - 12) * d * Math.sin(a))
    }
    c.lineWidth = 1.15
    c.strokeStyle = sign > 0 ? '#18446568' : '#466b8b38'
    c.stroke()
  }
  oval(c, 0, inner, '#30516b8c', 1.3)
  oval(c, 0, inner - 10, '#43718b88', 1.2)
  arc(c, 0, r + 20, accent, 2.4, t * 0.26, t * 0.26 + 0.8)
  c.restore()
  c.save()
  c.translate(0, -18 + Math.sin(t * 1.26) * 4)
  cube(c, t)
  c.restore()
}

function footplate(c: C, h: number, r: number, t: number) {
  glow(c, 0, h + 28, r + 98, 60, '#18446638')
  glow(c, 2, h + 23, r - 39, 42, '#214c6945')
  oval(c, h + 24, r + 34, '#4c769333', 1.3)
  oval(c, h + 24, r + 22, '#56809e58', 1.3)
  ticks(c, h + 24, r + 21, 180, '#4b69885b', -0.11 * t)
  arc(c, h + 24, r + 34, accent, 2, pi * 0.27, pi * 0.58)
}

// The fine lines follow a shared helix. Let the two exposed turns carry
// the moving orange registration points, behind the real video tiles.
function sweep(c: C, height: number, t: number, pulse: number) {
  const paths = 17
  const density = 144
  const a = 0.17 * Math.sin(t * 0.3) + 0.13 * Math.sin(pulse * pi)
  function at(f: number, v: number) {
    const taper = Math.sin(pi * f)
    const theta = -pi / 2 + tau * 1.5 * f + (a + (v - 0.5) * 0.91) * taper
    const r = (468 + 12 * taper - 96 * (1 - taper) ** 3) * (1 - 0.205 * v)
    return [-r * Math.cos(theta), height * (0.05 + 0.9 * f) + Math.sin(theta) * 27]
  }
  const lines = gradient(c, 490, [
    '#1a578756',
    '#295a863b',
    '#447da71a',
    '#5e87a307',
    '#447da71a',
    '#295a863b',
    '#1a578756',
  ])
  for (let i = 0; i < paths; i++) {
    const v = i / (paths - 1)
    c.beginPath()
    for (let j = 0; j <= density; j++) {
      const [x, y] = at(j / density, v)
      c.lineTo(x, y)
    }
    c.strokeStyle = i === 0 ? '#376d9990' : lines
    c.lineWidth = i === 0 ? 1.48 : 1.17
    c.stroke()
  }
  for (const sign of [-1, 1]) {
    const f = (sign === 1 ? 0.5 : 0.83) + 0.034 * Math.sin(t * 0.63 + sign)
    const [x, y] = at(f, 0)
    c.beginPath()
    for (let j = 0; j <= 16; ++j) {
      const [u, v] = at(f + (j - 16) * sign * 0.0016, 0)
      c.lineTo(u, v)
    }
    c.lineWidth = 2
    c.strokeStyle = accent
    c.stroke()
    c.beginPath()
    c.arc(x, y, 10, 0, tau)
    c.strokeStyle = '#ff61143d'
    c.lineWidth = 1.5
    c.stroke()
    c.beginPath()
    c.arc(x, y, 5.5, 0, tau)
    c.fillStyle = accent
    c.fill()
  }
}

export function makeEngravings(stage: HTMLElement, wake: () => void) {
  const film = filmDrawing(wake)
  const [back, front] = Array.from(
    stage.querySelectorAll('canvas'),
    (canvas) => canvas.getContext('2d')!,
  )
  let height = 0,
    pulse = 0,
    t = 0,
    count = 0
  let shade: CanvasGradient
  return {
    film,
    size(h: number, width: number) {
      const w = Math.max(1000, Math.min(1520, Math.round(width * devicePixelRatio)))
      if (height === h && w === front.canvas.width) return
      height = h
      for (const ctx of [back, front]) {
        ctx.canvas.width = w
        ctx.canvas.height = Math.round(((height + crown + foot) * w) / 1000)
        ctx.setTransform(w / 1000, 0, 0, w / 1000, w / 2, (crown * w) / 1000)
      }
      shade = gradient(front, 380, [
        '#ffffff87',
        '#153c593f',
        '#fbfdff0d',
        '#fff0',
        '#ffffff04',
        '#fff0',
        '#fff0',
        '#35537410',
        '#f2f9ff0c',
      ])
    },
    begin(time: number, flash: number, n: number) {
      t = time
      count = n
      pulse = flash
      for (const c of [back, front]) c.clearRect(-500, -crown, 1000, height + crown + foot + 1)
      if (n >= 4) sweep(back, height, t, pulse)
    },
    ring(
      i: number,
      id: string,
      y: number,
      h: number,
      shape: ReturnType<typeof projection>,
      turn: number,
      open: number,
    ) {
      const { x, rad: r, gap, slope, lift } = shape
      const c = front
      const top = gap + 3 - lift,
        base = h - gap - 3 - lift
      c.save()
      back.save()
      c.translate(x, y)
      back.translate(x, y)
      if (i === count - 1) footplate(back, h, r, t)
      c.transform(1, slope, 0, 1, 0, 0)
      back.transform(1, slope, 0, 1, 0, 0)
      if (i === 0) iris(c, r, t, pulse)
      // A narrow rear edge can be seen between adjacent strips.
      arc(back, top, r, '#4c739044', 1.4, pi, tau)
      band(back, top, r, base - top, '#fff')
      film.draw(c, id, turn, top, base - top, r, d, open)
      band(c, top, r, base - top, shade)
      for (const edge of [top, base]) {
        const dir = edge === top ? -1 : 1
        arc(c, edge + dir * 2, r, '#395b7a78', 1.35)
        arc(c, edge + dir * 5.5, r, '#6186a03b', 1)
      }
      if (open > 0.001) {
        c.globalAlpha = open
        arc(c, top - 7, r + 3, accent, 2.7)
        arc(c, base + 7, r + 3, accent, 2.7)
        scale(c, base + 10, r + 1, turn, true)
        scale(c, top - 20, r + 1, turn, false)
        const a = ((1 - pulse) * pi) / 2
        if (pulse > 0) {
          c.globalAlpha = open * Math.sin(pi * pulse)
          for (const edge of [top - 7, base + 7])
            for (const sign of [-1, 1])
              glow(c, sign * r * Math.cos(a), edge + r * d * Math.sin(a), 68, 9, '#ff67198a')
          c.globalAlpha = open
        }
        for (const side of [-1, 1]) {
          const mid = (top + base) / 2
          const left = side * (r + 11)
          line(c, [left - 10 * side, mid, left + 6 * side, mid], accent, 2.5)
          line(c, [left, mid - 8, left, mid + 8], accent, 2.5)
        }
        c.fillStyle = accent
        c.textAlign = 'center'
        c.font = '500 23px "IBM Plex Mono",monospace'
        c.fillText(String(i + 1).padStart(2, '0'), -r - 41, (top + base) / 2 + 8)
        const v = base + d * r + 24
        line(c, [-7, v + 8, 0, v, 7, v + 8], accent, 0, true)
      }
      c.restore()
      back.restore()
    },
  }
}
