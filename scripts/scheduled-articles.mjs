import fs from 'node:fs'
import path from 'node:path'

export const SCHEDULE_FILE = '_schedule.json'
const REQUIRED_FILES = ['article.md', 'metadata.md']

function arg(name) {
  const index = process.argv.indexOf(name)
  return index === -1 ? null : process.argv[index + 1]
}

export function readSchedule(sourceDir) {
  const file = path.join(sourceDir, SCHEDULE_FILE)
  if (!fs.existsSync(file)) return []
  const manifest = JSON.parse(fs.readFileSync(file, 'utf8'))
  if (!Array.isArray(manifest.articles)) {
    throw new Error(`${SCHEDULE_FILE} に articles 配列がありません`)
  }
  const seen = new Set()
  return manifest.articles.map(({ slug, publishAt }) => {
    if (!/^seo-\d{3}$/.test(slug) || seen.has(slug) || Number.isNaN(new Date(publishAt).getTime())) {
      throw new Error(`${SCHEDULE_FILE} の記事または公開日時が不正です: ${slug}`)
    }
    seen.add(slug)
    return { slug, publishAt }
  })
}

function listCompleteArticles(sourceDir) {
  const articles = []
  for (const entry of fs.readdirSync(sourceDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || !/^seo-\d{3}$/.test(entry.name)) continue
    const dir = path.join(sourceDir, entry.name)
    if (REQUIRED_FILES.every((file) => fs.existsSync(path.join(dir, file)))) articles.push(entry.name)
  }
  return articles.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
}

function nextDate(date) {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10)
}

function jstDate(now) {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now)
  const values = Object.fromEntries(parts.filter(({ type }) => type !== 'literal').map(({ type, value }) => [type, value]))
  return `${values.year}-${values.month}-${values.day}`
}

function firstAvailableDate(now) {
  const today = jstDate(now)
  return now < new Date(`${today}T09:00:00+09:00`) ? today : nextDate(today)
}

function writeSchedule(sourceDir, articles) {
  fs.writeFileSync(path.join(sourceDir, SCHEDULE_FILE), `${JSON.stringify({ version: 1, timezone: 'Asia/Tokyo', articles }, null, 2)}\n`)
}

export function assignNewArticles({ sourceDir, contentDir, now = new Date() }) {
  const scheduled = readSchedule(sourceDir)
  const registered = new Set(scheduled.map(({ slug }) => slug))
  const published = new Set(fs.existsSync(contentDir)
    ? fs.readdirSync(contentDir, { withFileTypes: true }).filter((entry) => entry.isDirectory() && /^seo-\d{3}$/.test(entry.name)).map(({ name }) => name)
    : [])
  const counts = new Map()
  for (const { publishAt } of scheduled) counts.set(publishAt.slice(0, 10), (counts.get(publishAt.slice(0, 10)) ?? 0) + 1)
  const added = []
  for (const slug of listCompleteArticles(sourceDir)) {
    if (registered.has(slug) || published.has(slug)) continue
    let date = firstAvailableDate(now)
    while ((counts.get(date) ?? 0) >= 2) date = nextDate(date)
    const publishAt = `${date}T09:00:00+09:00`
    scheduled.push({ slug, publishAt })
    registered.add(slug)
    counts.set(date, (counts.get(date) ?? 0) + 1)
    added.push({ slug, publishAt })
  }
  writeSchedule(sourceDir, scheduled)
  return added
}

function reserveToday({ sourceDir, now, slugs }) {
  const completeArticles = new Set(listCompleteArticles(sourceDir))
  const requested = new Set(slugs)
  if (requested.size !== slugs.length || slugs.length > 2 || slugs.some((slug) => !completeArticles.has(slug))) {
    throw new Error('公開する記事IDを1〜2件指定し、各記事の必須ファイルを確認してください')
  }

  const today = jstDate(now)
  const publishAt = `${today}T09:00:00+09:00`
  if (now < new Date(publishAt)) throw new Error('手動公開は日本時間09:00以降に実行してください')

  const schedule = readSchedule(sourceDir)
  const due = schedule.filter((article) => article.publishAt < publishAt)
  const selected = slugs.filter((slug) => !due.some((article) => article.slug === slug))
  const remaining = schedule.filter((article) => !requested.has(article.slug) || article.publishAt < publishAt)
  if (selected.length + remaining.filter((article) => article.publishAt.slice(0, 10) === today).length > 2) {
    throw new Error('本日の公開枠は最大2本です')
  }
  writeSchedule(sourceDir, [...remaining, ...selected.map((slug) => ({ slug, publishAt }))])
}

export function promoteDueArticles({ sourceDir, contentDir, now = new Date() }) {
  const promoted = []
  for (const { slug, publishAt } of readSchedule(sourceDir).filter(({ publishAt }) => new Date(publishAt) <= now)) {
    const source = path.join(sourceDir, slug)
    const target = path.join(contentDir, slug)
    let copied = false
    for (const file of REQUIRED_FILES) {
      const sourceFile = path.join(source, file)
      const targetFile = path.join(target, file)
      if (!fs.existsSync(sourceFile)) throw new Error(`非公開原稿に必須ファイルがありません: ${sourceFile}`)
      if (fs.existsSync(targetFile)) {
        if (!fs.readFileSync(sourceFile).equals(fs.readFileSync(targetFile))) throw new Error(`公開済み記事が原稿と一致しません: ${targetFile}`)
      } else {
        fs.mkdirSync(target, { recursive: true })
        fs.copyFileSync(sourceFile, targetFile)
        copied = true
      }
    }
    if (copied) promoted.push(slug)
  }
  return promoted
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename)) {
  const sourceDir = arg('--source-dir')
  const contentDir = arg('--content-dir')
  const uploadedAt = arg('--uploaded-at')
  const now = uploadedAt ? new Date(uploadedAt) : new Date()
  if (!sourceDir || !contentDir || Number.isNaN(now.getTime())) process.exit(2)
  const publishToday = process.env.PUBLISH_TODAY?.trim()
  if (publishToday) {
    reserveToday({ sourceDir, now, slugs: publishToday.split(',').map((slug) => slug.trim()) })
  }
  const added = assignNewArticles({ sourceDir, contentDir, now })
  const promoted = promoteDueArticles({ sourceDir, contentDir, now })
  console.log(`[scheduled-articles] assigned=${added.length} promoted=${promoted.length}`)
}
