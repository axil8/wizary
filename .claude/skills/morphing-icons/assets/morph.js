// Morphing icons: any icon becomes any other by moving the same three lines.
// Technique from Benji Taylor, "Morphing icons with Claude" (benji.org/morphing-icons-with-claude).
// This is design-ops' own implementation (no third-party code). Plain JS, no dependencies.
//
//   import { mountMorphingIcon } from './morph.js'
//   const icon = mountMorphingIcon(el, { icon: 'menu', size: 20 })
//   icon.set('cross')            // morphs (interruptible); icon.set('cross', { animate: false }) snaps
//
// Rules the data follows:
//  - Every icon is exactly 3 lines on a 14×14 grid. An unused line is a zero-length point with o: 0,
//    placed where it should grow from (the centre by default, or a vertex it belongs to).
//  - Icons that are one shape at different angles share a `group` and differ only by `rotation`.
//    Inside a group the whole svg rotates (shortest way); across groups the lines move.

export const VIEW = 14
export const DURATION = 300                   // ms
export const EASE = [0.32, 0.72, 0, 1]        // cubic-bezier: quick departure, long soft settle

const P = (x, y) => ({ x1: x, y1: y, x2: x, y2: y, o: 0 })   // a hidden point
const L = (x1, y1, x2, y2) => ({ x1, y1, x2, y2, o: 1 })
const C = P(7, 7)

const ARROW = [L(2.5, 7, 11.5, 7), L(7.5, 3, 11.5, 7), L(7.5, 11, 11.5, 7)]
const CHEVRON = [P(9, 7), L(5, 3, 9, 7), L(5, 11, 9, 7)]
const PLUS = [L(7, 2.5, 7, 11.5), L(2.5, 7, 11.5, 7), C]

export const ICONS = {
  'arrow-right': { group: 'arrow', lines: ARROW, rotation: 0 },
  'arrow-down': { group: 'arrow', lines: ARROW, rotation: 90 },
  'arrow-left': { group: 'arrow', lines: ARROW, rotation: 180 },
  'arrow-up': { group: 'arrow', lines: ARROW, rotation: 270 },
  'chevron-right': { group: 'chevron', lines: CHEVRON, rotation: 0 },
  'chevron-down': { group: 'chevron', lines: CHEVRON, rotation: 90 },
  'chevron-left': { group: 'chevron', lines: CHEVRON, rotation: 180 },
  'chevron-up': { group: 'chevron', lines: CHEVRON, rotation: 270 },
  plus: { group: 'plus', lines: PLUS, rotation: 0 },
  cross: { group: 'plus', lines: PLUS, rotation: 45 },
  minus: { group: 'minus', lines: [P(7, 7), L(2.5, 7, 11.5, 7), P(7, 7)], rotation: 0 },
  equals: { group: 'equals', lines: [L(2.5, 5, 11.5, 5), P(7, 7), L(2.5, 9, 11.5, 9)], rotation: 0 },
  menu: { group: 'menu', lines: [L(2.5, 4, 11.5, 4), L(2.5, 7, 11.5, 7), L(2.5, 10, 11.5, 10)], rotation: 0 },
  check: { group: 'check', lines: [L(2.75, 7.25, 5.75, 10.25), L(5.75, 10.25, 11.25, 4), P(5.75, 10.25)], rotation: 0 },
  play: { group: 'play', lines: [L(4.5, 3, 4.5, 11), L(4.5, 11, 11, 7), L(4.5, 3, 11, 7)], rotation: 0 },
  pause: { group: 'pause', lines: [L(4.5, 3.5, 4.5, 10.5), P(7, 7), L(9.5, 3.5, 9.5, 10.5)], rotation: 0 },
  download: { group: 'download', lines: [L(3, 11.5, 11, 11.5), L(4, 5.5, 7, 8.5), L(10, 5.5, 7, 8.5)], rotation: 0 },
  upload: { group: 'upload', lines: [L(3, 11.5, 11, 11.5), L(4, 6.5, 7, 3.5), L(10, 6.5, 7, 3.5)], rotation: 0 },
  external: { group: 'external', lines: [L(4, 10, 10, 4), L(5.5, 4, 10, 4), L(10, 4, 10, 8.5)], rotation: 0 },
  more: { group: 'more', lines: [L(3, 7, 3, 7), L(7, 7, 7, 7), L(11, 7, 11, 7)], rotation: 0 },
  asterisk: { group: 'asterisk', lines: [L(7, 2.5, 7, 11.5), L(3.1, 4.75, 10.9, 9.25), L(3.1, 9.25, 10.9, 4.75)], rotation: 0 },
}
export const ICON_NAMES = Object.keys(ICONS)

// RTL: a direction-bearing icon mirrors by name, so it rotates within its group (never re-morphs).
const MIRROR = { right: 'left', left: 'right' }
export function forDir(name, dir) {
  if (dir !== 'rtl') return name
  const m = name.match(/^(arrow|chevron)-(right|left)$/)
  return m ? `${m[1]}-${MIRROR[m[2]]}` : name
}

const rot = (x, y, deg) => {
  const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r)
  return [7 + (x - 7) * c - (y - 7) * s, 7 + (x - 7) * s + (y - 7) * c]
}
const bake = (lines, deg) => (deg % 360 === 0 ? lines.map(l => ({ ...l })) : lines.map(l => {
  const [x1, y1] = rot(l.x1, l.y1, deg), [x2, y2] = rot(l.x2, l.y2, deg)
  return { x1, y1, x2, y2, o: l.o }
}))
const same = (a, b) => a.every((l, i) => ['x1', 'y1', 'x2', 'y2', 'o'].every(k => Math.abs(l[k] - b[i][k]) < 1e-6))

function bezier([p1x, p1y, p2x, p2y]) {
  const cx = 3 * p1x, bx = 3 * (p2x - p1x) - cx, ax = 1 - cx - bx
  const cy = 3 * p1y, by = 3 * (p2y - p1y) - cy, ay = 1 - cy - by
  const X = t => ((ax * t + bx) * t + cx) * t, Y = t => ((ay * t + by) * t + cy) * t
  const dX = t => (3 * ax * t + 2 * bx) * t + cx
  return x => {
    let t = x
    for (let i = 0; i < 8; i++) { const d = dX(t); if (Math.abs(d) < 1e-6) break; t -= (X(t) - x) / d }
    return Y(Math.min(1, Math.max(0, t)))
  }
}
const ease = bezier(EASE)

export function mountMorphingIcon(host, { icon = 'menu', size = 16, stroke = 1.5, duration = DURATION } = {}) {
  const NS = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('viewBox', `0 0 ${VIEW} ${VIEW}`)
  svg.setAttribute('width', size); svg.setAttribute('height', size)
  svg.setAttribute('fill', 'none'); svg.setAttribute('aria-hidden', 'true')
  svg.style.display = 'block'; svg.style.overflow = 'visible'
  const els = [0, 1, 2].map(() => {
    const l = document.createElementNS(NS, 'line')
    l.setAttribute('stroke', 'currentColor'); l.setAttribute('stroke-width', stroke)
    l.setAttribute('stroke-linecap', 'round'); svg.appendChild(l); return l
  })
  host.appendChild(svg)

  const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  let name = icon, lines = bake(ICONS[icon].lines, 0), angle = ICONS[icon].rotation, raf = 0

  const paint = () => {
    svg.style.transform = angle % 360 ? `rotate(${angle}deg)` : ''
    lines.forEach((l, i) => {
      const e = els[i]
      e.setAttribute('x1', l.x1); e.setAttribute('y1', l.y1); e.setAttribute('x2', l.x2); e.setAttribute('y2', l.y2)
      e.setAttribute('opacity', l.o)
    })
  }
  paint()

  function set(next, { animate = true } = {}) {
    const to = ICONS[next]
    if (!to) throw new Error(`morphing-icons: unknown icon "${next}"`)
    const from = ICONS[name]
    cancelAnimationFrame(raf)
    // At rest after a line morph the angle is baked in; unbake it so a same-group change can rotate.
    if (angle % 360 === 0 && same(lines, bake(from.lines, from.rotation))) {
      lines = from.lines.map(l => ({ ...l })); angle = from.rotation
    }
    const startLines = lines.map(l => ({ ...l })), startAngle = angle
    let endLines, endAngle
    // Same shape, other angle, and the lines are still that shape: rotate the whole icon.
    if (to.group === from.group && same(startLines, from.lines)) {
      // Aim at the target angle itself (not old + delta), so an interrupted turn still lands square.
      let d = ((to.rotation - startAngle) % 360 + 540) % 360 - 180
      endLines = startLines; endAngle = startAngle + d
    } else {
      // Anything else: bake the current angle into the lines (visually identical), then move the lines.
      const flat = bake(startLines, startAngle)
      startLines.splice(0, 3, ...flat)
      endLines = bake(to.lines, to.rotation); endAngle = 0
    }
    const a0 = startLines === endLines ? startAngle : 0
    name = next
    if (!animate || reduced() || duration <= 0) { lines = endLines.map(l => ({ ...l })); angle = endAngle; paint(); return }
    const t0 = performance.now()
    const step = now => {
      const k = ease(Math.min(1, (now - t0) / duration))
      lines = startLines.map((s, i) => {
        const e = endLines[i], out = {}
        for (const key of ['x1', 'y1', 'x2', 'y2', 'o']) out[key] = s[key] + (e[key] - s[key]) * k
        return out
      })
      angle = a0 + (endAngle - a0) * k
      paint()
      if (k < 1) raf = requestAnimationFrame(step)
      else if (endAngle % 360 === 0) angle = 0
    }
    raf = requestAnimationFrame(step)
  }

  return { set, get icon() { return name }, el: svg, destroy() { cancelAnimationFrame(raf); svg.remove() } }
}
