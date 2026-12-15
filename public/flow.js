const $ = (q, r = document) => r.querySelector(q),
  $$ = (q, r = document) => [...r.querySelectorAll(q)]
const n0 = (v) => Math.round(v).toLocaleString('ja-JP')
const motion = matchMedia('(prefers-reduced-motion: reduce)')
let RM = motion.matches
const SIMD = { n: 30, r: 150, o: 50, c: 120, t: 100, p: 4.3 }
function simCalc(v) {
  if (
    Object.values(v).some((x) => !isFinite(x) || x < 0) ||
    v.r <= v.o ||
    v.p <= 0 ||
    !Number.isSafeInteger(v.n) ||
    v.n <= 0 ||
    v.p > 100 ||
    v.c > v.r ||
    v.c < v.o ||
    v.t > v.r ||
    v.t < v.o
  )
    return null
  const cl = (x) => Math.min(v.n, Math.max(0, x)),
    x0 = cl((v.n * (v.r - v.c)) / (v.r - v.o)),
    x1 = cl((v.n * (v.r - v.t)) / (v.r - v.o)),
    d = x1 - x0,
    ay = Math.max(0, d / (v.p / 100))
  return { x0, x1, d, ay, am: ay / 12, sv: (v.c - v.t) * v.n, n: v.n }
}
const f1 = (x) => (Math.round(x * 10) / 10).toLocaleString('ja-JP')
function sim() {
  const v = Object.fromEntries(
      Object.keys(SIMD).map((k) => [k, parseFloat($('#sim-' + k)?.value)]),
    ),
    r = simCalc(v)
  $('#sim-warning').textContent = r
    ? ''
    : '人数は正の整数、採用率は0より大きく100以下にしてください。人材紹介の単価は紹介以外より高くし、平均と目標をその範囲に設定してください。'
  if (!r) {
    $$('.sk-d1,.sk-am,.sk-sv').forEach((el) => (el.textContent = '—'))
    $$('.bars2 i').forEach((el) => (el.style.width = '0%'))
    ;['so-d', 'so-x0', 'so-x1', 'so-ay', 'so-am', 'so-sv'].forEach(
      (i) => ($('#' + i).textContent = '—'),
    )
    return null
  }
  $('#so-d').textContent = (r.d >= 0 ? '＋' : '−') + f1(Math.abs(r.d))
  $('#so-x0').textContent = f1(r.x0)
  $('#so-x1').textContent = f1(r.x1)
  $('#so-ay').textContent = '約' + n0(r.ay)
  $('#so-am').textContent = '約' + n0(r.am)
  $('#so-sv').textContent = n0(r.sv)
  const w = (id, x) => ($('#' + id).style.width = (x / r.n) * 100 + '%')
  w('sb-r0', r.n - r.x0)
  w('sb-o0', r.x0)
  w('sb-r1', r.n - r.x1)
  w('sb-o1', r.x1)
  document.dispatchEvent(new CustomEvent('sim', { detail: { v, r } }))
  return r
}
if ($('#simf')) {
  try {
    const sv = JSON.parse(localStorage.getItem('hrp-sim') || 'null')
    if (sv)
      Object.entries(sv).forEach(([k, x]) => {
        const el = $('#sim-' + k)
        if (el) el.value = x
      })
  } catch (e) {}
  $('#simf').addEventListener('input', () => {
    sim()
    try {
      localStorage.setItem(
        'hrp-sim',
        JSON.stringify(
          Object.fromEntries(
            Object.keys(SIMD).map((k) => [k, $('#sim-' + k).value]),
          ),
        ),
      )
    } catch (e) {}
  })
  $('#sim-reset').addEventListener('click', () => {
    Object.entries(SIMD).forEach(([k, x]) => ($('#sim-' + k).value = x))
    try {
      localStorage.removeItem('hrp-sim')
    } catch (e) {}
    sim()
  })
}
const COST = { add: [180, 780, 1380, 1980], hrp: [0, 180, 360, 540] }
function cost(y) {
  $$('.yrs button').forEach((b) => {
    b.classList.toggle('on', +b.dataset.y === y)
    b.setAttribute('aria-pressed', +b.dataset.y === y)
  })
  $('.cb.add .t i').style.width = (COST.add[y] / 1980) * 100 + '%'
  $('.cb.me .t i').style.width = Math.max(0.6, (COST.hrp[y] / 1980) * 100) + '%'
  $('.cb.add em').textContent = n0(COST.add[y])
  $('.cb.me em').textContent = n0(COST.hrp[y])
  $('#cdiff').textContent = n0(COST.add[y] - COST.hrp[y])
}
if ($('#cost'))
  $$('.yrs button').forEach((b) =>
    b.addEventListener('click', () => cost(+b.dataset.y)),
  )

function formData() {
  return {
    kind: $('input[name=kind]:checked')?.value || '無料診断',
    company: $('#f-co').value.trim(),
    job: $('#f-jb').value.trim(),
    area: $('#f-ar').value.trim(),
    bases: $('#f-bs').value.trim(),
    name: $('#f-nm').value.trim(),
    email: $('#f-ml').value.trim(),
    routes: $$('input[name=route]:checked').map((x) => x.value),
    msg: $('#f-msg').value.trim(),
  }
}
const today = () => {
  const d = new Date()
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
}
function skel() {
  const co = ($('#f-co')?.value || '').trim() || '貴社名',
    jb = ($('#f-jb')?.value || '').trim(),
    ar = ($('#f-ar')?.value || '').trim(),
    kind = $('input[name=kind]:checked')?.value || '無料診断'
  $$('.sk-co').forEach((e) => (e.textContent = co + ' 御中'))
  $$('.sk-co2').forEach((e) => (e.textContent = co + ' 御中'))
  $$('.sk-t').forEach(
    (e) => (e.textContent = (jb ? jb + 'の' : '') + '採用支援のご提案'),
  )
  $$('.sk-l').forEach(
    (e) =>
      (e.textContent =
        (ar ? ar + 'で' : '') +
        (kind === '有料診断'
          ? '拠点別・経路別の応募と採用、媒体費・紹介手数料、市場と競合を調べた結果と、90日間の実行優先順位をまとめます。'
          : '採用ページ、検索・地図、SNS、応募までの導線を公開情報から調べ、最初に見直す場所をまとめます。')),
  )
  $$('.sk-d').forEach((e) => (e.textContent = today()))
  $$('.sk-jb').forEach((e) => (e.textContent = (jb || '採用') + 'ページ'))
  $$('.sk-area').forEach((e) => (e.textContent = ar ? `対象の地域：${ar}` : ''))
}
document.addEventListener('sim', (e) => {
  const r = e.detail.r
  $$('.sk-d1').forEach(
    (x) => (x.textContent = (r.d >= 0 ? '＋' : '−') + f1(Math.abs(r.d))),
  )
  $$('.sk-am').forEach((x) => (x.textContent = '約' + n0(r.am)))
  $$('.sk-sv').forEach((x) => (x.textContent = n0(r.sv)))
})
;['input', 'change'].forEach((ev) => $('#req')?.addEventListener(ev, skel))

{
  /* 川：段階ごとの幅（平方根で縮尺）と流れる粒 */
  const svg = $('#river'),
    NS = 'http://www.w3.org/2000/svg'

  const data = $$('.step')
    .slice(0, 6)
    .map((article) => ({
      label: $('.sn', article).firstChild.textContent,
      value: $('.sv', article).textContent.replaceAll(' ', ''),
    }))
  const X = data.map((_, i) => (i + 0.5) * 1000 / 6),
    VAL = data.map((d) => parseInt(d.value, 10) || null)
  const H = VAL.map((v) =>
      v === null ? 230 : 14 + 200 * Math.sqrt(v / VAL[1]),
    ),
    CY = 300
  const halfAt = (x) => {
    if (x <= X[0]) return H[0]
    if (x >= X[5]) return H[5]
    for (let i = 0; i < 5; i++)
      if (x <= X[i + 1]) {
        const t = (x - X[i]) / (X[i + 1] - X[i]),
          e = t * t * (3 - 2 * t)
        return H[i] + (H[i + 1] - H[i]) * e
      }
    return H[5]
  }
  let top = `M0 ${CY - H[0]}`,
    bot = ''
  for (let x = 0; x <= 1000; x += 10) top += ` L${x} ${CY - halfAt(x)}`
  for (let x = 1000; x >= 0; x -= 10) bot += ` L${x} ${CY + halfAt(x)}`
  const el = (t, a) => {
    const e = document.createElementNS(NS, t)
    for (const k in a) e.setAttribute(k, a[k])
    svg.appendChild(e)
    return e
  }
  const defs = el('defs', {})
  defs.innerHTML =
    '<linearGradient id="rg" x1="0" x2="1"><stop offset="0" stop-color="#0E4A6E"/><stop offset="1" stop-color="#00A0E8"/></linearGradient><marker id="ah" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#FFD9E4"/></marker>'
  el('path', { d: top + bot + ' Z', fill: 'url(#rg)', opacity: '.35' })
  const zones = X.map((x, i) =>
    el('rect', {
      class: 'zone',
      x: x - 1000 / 12,
      y: CY - H[i] - 6,
      width: 1000 / 6,
      height: 2 * H[i] + 12,
      fill: '#00A0E8',
      opacity: 0,
      rx: 6,
    }),
  )
  X.forEach((x, i) =>
    el('line', {
      x1: x,
      x2: x,
      y1: 40,
      y2: 580,
      stroke: '#EAF1F7',
      'stroke-opacity': 0.08,
    }),
  )
  const ret = el('g', { class: 'ret' })
  ;[
    [X[5], X[3], 'p'],
    [X[5], X[2], 'q'],
    [X[4], X[1], 'r'],
  ].forEach(([a, b], k) => {
    const p = document.createElementNS(NS, 'path')
    p.setAttribute(
      'd',
      `M${a} ${CY - H[X.indexOf(a)] - 50 - k * 10} C ${a - 60} ${40 + k * 26}, ${b + 60} ${40 + k * 26}, ${b} ${CY - H[X.indexOf(b)] - 50 - k * 10}`,
    )
    p.setAttribute('fill', 'none')
    p.setAttribute('stroke', '#FFD9E4')
    p.setAttribute('stroke-width', 2.5)
    p.setAttribute('stroke-dasharray', '6 6')
    p.setAttribute('marker-end', 'url(#ah)')
    ret.appendChild(p)
  })
  const P = Array.from({ length: 90 }, () => ({
    x: Math.random() * 1000,
    o: Math.random() * 2 - 1,
    u: Math.random(),
    sp: 0.6 + Math.random() * 1.2,
    c: el('circle', { r: 3.2, fill: '#BFEAFF' }),
  }))
  let raf = 0,
    visible = false
  function frame() {
    for (const p of P) {
      if (!RM) {
        p.x += p.sp
        if (p.x > 1000) {
          p.x = 0
          p.u = Math.random()
          p.o = Math.random() * 2 - 1
        }
      }
      const h = halfAt(p.x),
        alive = p.x < X[0] + 40 || p.u < Math.max(0.035, h / 230)
      p.c.setAttribute('cx', p.x)
      p.c.setAttribute('cy', CY + p.o * h * 0.85)
      p.c.setAttribute('opacity', alive ? 0.9 : 0)
    }
    if (!RM && visible && !document.hidden) raf = requestAnimationFrame(frame)
  }
  frame()

  function animate() {
    cancelAnimationFrame(raf)
    if (visible && !document.hidden) frame()
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    animate()
  }).observe(svg)
  document.addEventListener('visibilitychange', animate)
  motion.addEventListener('change', () => {
    RM = motion.matches
    animate()
  })
  const steps = $$('.step')
  const controls = data.map(({ label, value }) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.setAttribute('aria-label', value === '—' ? label : label + ' ' + value)
    const number = document.createElement('span')
    number.className = 'val'
    number.textContent = value
    const caption = document.createElement('span')
    caption.className = 'lab'
    caption.textContent = label
    button.append(number, caption)
    $('.river-zones').append(button)
    return button
  })
  const labs = $$('.river-zones .lab')
  const vals = $$('.river-zones .val')
  controls.push($('#feedback'))
  let active = -1
  function setStep(i) {
    if (active === i) return
    active = i
    controls.forEach((button, k) => button.setAttribute('aria-pressed', k === i))
    steps.forEach((step, k) => step.setAttribute('aria-hidden', k !== i))
    steps.forEach((s, k) => s.classList.toggle('on', k === i))
    zones.forEach((z, k) => z.setAttribute('opacity', k === i ? 0.32 : 0))
    labs.forEach((t, k) => t.classList.toggle('on', k === i || i === 6))
    vals.forEach((t, k) => t.classList.toggle('on', k <= i))
    ret.classList.toggle('on', i === 6)
  }

  controls.forEach((button, i) => {
    // Only actual mouse movement should override a scroll under a resting pointer.
    button.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) setStep(i)
    })
    button.addEventListener('click', () => setStep(i))
    button.addEventListener('focus', () => setStep(i))
    button.addEventListener('keydown', (e) => {
      const delta = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
      if (!delta) return
      e.preventDefault()
      controls[(i + delta + controls.length) % controls.length].focus({ preventScroll: true })
    })
  })

  // Keep a manual choice until scrolling crosses the next step boundary.
  const film = $('.film')
  const intro = $('.film .intro')
  const flow = $('.scrolly')
  film.classList.add('interactive')
  let previous = -1
  function syncScroll() {
    const range = film.offsetHeight - intro.offsetHeight - flow.offsetHeight
    const start = film.getBoundingClientRect().top + window.scrollY + intro.offsetHeight - parseFloat(getComputedStyle(flow).top)
    const index = Math.max(0, Math.min(steps.length - 1,
      Math.floor((window.scrollY - start) / Math.max(1, range) * steps.length)))
    if (index !== previous) setStep(index)
    previous = index
  }
  syncScroll()
  window.addEventListener('scroll', syncScroll, { passive: true })
  window.addEventListener('resize', syncScroll)
  new ResizeObserver(syncScroll).observe(film)
}
sim()
cost(3)
skel()
$('#simf').onsubmit = (e) => e.preventDefault()

const req = $('#req'),
  send = $('button[type=submit]', req),
  error = $('#f-err')
let pending = null
send.disabled = false
req.addEventListener('submit', async (event) => {
  event.preventDefault()
  if (send.disabled) return
  error.textContent = ''
  const f = formData()
  const fail = (message, id) => {
    error.textContent = message
    $(id).focus()
  }
  if (!f.company || !f.name || !f.email)
    return fail(
      '会社名・ご担当者名・メールアドレスを入力してください。',
      !f.company ? '#f-co' : !f.name ? '#f-nm' : '#f-ml',
    )
  if (
    !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(f.email) ||
    !$('#f-ml').validity.valid
  )
    return fail('メールアドレスの形式を確認してください。', '#f-ml')
  if (!$('#f-bs').validity.valid)
    return fail('拠点数は1以上の整数で入力してください。', '#f-bs')
  if (!$('#consent').checked)
    return fail('プライバシーポリシーへの同意が必要です。', '#consent')
  if (
    location.hostname !== 'hrpartner.robottte.com' &&
    !['localhost', '127.0.0.1'].includes(location.hostname)
  ) {
    error.textContent = '確認用のため送信されず、申込みは記録されていません。'
    return
  }
  const inputs = Object.fromEntries(
    Object.keys(SIMD).map((k) => [k, $('#sim-' + k).valueAsNumber]),
  )
  if (!simCalc(inputs))
    return fail(
      '試算の入力内容を修正するか、入力例に戻してください。',
      '#sim-reset',
    )
  const body = JSON.stringify({ ...f, consent: true, simulation: inputs })
  if (body !== pending?.body) pending = { body, key: crypto.randomUUID() }
  const endpoint =
    location.hostname === 'hrpartner.robottte.com'
      ? 'https://robottte-documents-18173134733.asia-northeast1.run.app/api/diagnoses'
      : '/api/diagnoses'
  send.disabled = true
  send.textContent = '送信中…'
  const controller = new AbortController(),
    timer = setTimeout(() => controller.abort(), 30000)
  try {
    const r = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': pending.key,
      },
      body,
      signal: controller.signal,
    })
    const receipt = await r.json()
    if (!r.ok || receipt.id !== pending.key || receipt.saved !== true) {
      error.textContent =
        r.status === 400 || r.status === 429
          ? receipt.error
          : '受付を確認できませんでした。入力内容を変えずに再度お試しください。'
      return
    }
    $('#done-t').textContent =
      f.kind + 'の申込みを記録しました。担当者からメールでご連絡します。'
    req.hidden = true
    $('#done').hidden = false
    $('#done').scrollIntoView({ block: 'center' })
    pending = null
    window.gtag?.('event', 'diagnosis_complete', { service: 'hr-partner' })
  } catch {
    error.textContent =
      '受付を確認できませんでした。もう一度お試しいただくか、support@robottte.com へご連絡ください。'
  } finally {
    clearTimeout(timer)
    send.disabled = false
    send.textContent = 'この内容で申し込む'
  }
})
