/* Scroll only updates the connecting line, never moves or conceals the copy. */
(() => {
  'use strict'
  const bridge = document.querySelector('.story-bridge')
  const steps = document.querySelector('[data-reading-flow]')
  if (!bridge || !steps) return
  const svg = bridge.querySelector('svg')
  const band = bridge.querySelector('.ribbon-band')
  const line = bridge.querySelector('.ribbon-line')
  const track = steps.querySelector('.reading-track')
  const rows = [...steps.children].filter(e => e.tagName === 'DIV')
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  let pending = 0
  const clamp = n => Math.max(0, Math.min(1, n))
  function render() {
    pending = 0
    const box = bridge.getBoundingClientRect(), w = box.width, h = box.height
    const target = document.querySelector('#diff .in').getBoundingClientRect().left + 24
    const progress = media.matches ? 1 : clamp((innerHeight - box.top) / (innerHeight * .65 + h))
    const half = w * (.22 * (1 - progress) + .015)
    const start = w * .65, end = Math.min(w - 24, Math.max(24, target))
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
    band.setAttribute('d', `M${start-half} 0 C${start-half} ${h*.45} ${end-1} ${h*.36} ${end-1} ${h*.8} L${end+1} ${h*.8} C${end+1} ${h*.36} ${start+half} ${h*.45} ${start+half} 0 Z`)
    line.setAttribute('d', `M${start} 0 C${start} ${h*.4} ${end} ${h*.35} ${end} ${h*.8} L${end} ${h}`)
    bridge.dataset.ready = 'true'
    const t = track.getBoundingClientRect(), readingY = innerHeight * .55
    const reached = media.matches ? 1 : clamp((readingY - t.top) / t.height)
    steps.style.setProperty('--reading-progress', `${reached * 100}%`)
    let active = -1
    if (readingY >= steps.getBoundingClientRect().top && readingY <= steps.getBoundingClientRect().bottom) {
      rows.forEach((row, i) => { if (row.getBoundingClientRect().top + 44 <= readingY) active = i })
    }
    rows.forEach((row, i) => row.toggleAttribute('data-current', !media.matches && i === active))
  }
  function schedule() { if (!pending && !document.hidden) pending = requestAnimationFrame(render) }
  addEventListener('scroll', schedule, { passive:true })
  addEventListener('resize', schedule)
  addEventListener('pageshow', schedule)
  document.addEventListener('visibilitychange', schedule)
  media.addEventListener('change', schedule)
  new ResizeObserver(schedule).observe(document.querySelector('main'))
  document.fonts?.ready.then(schedule)
  schedule()
})()
