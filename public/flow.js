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
