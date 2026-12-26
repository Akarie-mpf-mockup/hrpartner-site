/* Approved opening 01: a short, skippable flow of light. */
(() => {
  'use strict'
  const root = document.querySelector('.funnel')
  const layer = document.querySelector('#opening-layer')
  if (!root || !layer) return
  // The React development wrapper may contain the overlay; put it beside the page.
  document.body.append(layer)
  const $ = s => document.querySelector(s)
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const key = 'hrpartner-opening-flow-v1'
  const read = (area, name) => { try { return window[area].getItem(key + name) } catch { return null } }
  const write = (area, name, value) => { try { window[area].setItem(key + name, value) } catch {} }
  const skip = $('#opening-skip')
  let active = false, timer, safety, returnTo, oldOverflow, background = []
  const muted = () => media.matches
  function finish(reason = 'complete') {
    if (!active) return
    active = false
    clearTimeout(timer); clearTimeout(safety)
    layer.hidden = true
    document.body.style.overflow = oldOverflow
    background.forEach(([element, inert]) => { element.inert = inert })
    background = []
    ;(returnTo?.isConnected ? returnTo : root).focus({ preventScroll: true })
    $('#opening-end').textContent = reason === 'complete' ? '採用ファネルを操作できます。' : '演出を省略しました。'
  }
  function play(trigger = null) {
    if (active) finish('restart')
    write('sessionStorage', '-seen', '1')
    if (muted()) return
    returnTo = trigger
    active = true
    oldOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    background = [...document.body.children].filter(e => e !== layer && e.tagName !== 'SCRIPT' && e.id !== 'opening-end').map(e => [e, e.inert])
    background.forEach(([e]) => { e.inert = true })
    layer.hidden = false
    skip.focus({ preventScroll: true })
    timer = setTimeout(() => finish(), 2600)
    safety = setTimeout(() => finish('timeout'), 3100)
  }
  skip.onclick = () => finish('skip')
  document.addEventListener('keydown', e => {
    if (!active) return
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); finish('skip') }
    if (e.key === 'Tab') { e.preventDefault(); skip.focus() }
  }, true)
  function motion() { if (muted()) finish('reduced') }
  media.addEventListener('change', motion)
  document.addEventListener('visibilitychange', () => { if (document.hidden) finish('hidden') })
  window.addEventListener('pagehide', () => finish('pagehide'))
  window.addEventListener('hashchange', () => finish('navigation'))
  motion()
  // Deep links and restored scroll positions should open directly at their target.
  if (read('sessionStorage', '-seen') !== '1' && !muted() && (!location.hash || location.hash === '#top') && scrollY < 100) requestAnimationFrame(() => play())
})()
