import fs from 'node:fs'
import path from 'node:path'

const contentDir = path.resolve('content/column')

function metadata(file) {
  if (!fs.existsSync(file)) return {}
  return Object.fromEntries(fs.readFileSync(file, 'utf8').split(/\r?\n/).flatMap((line) => {
    const match = line.match(/^[-*]\s+([^：:]+)[：:]\s*(.+)$/)
    return match ? [[match[1].trim(), match[2].trim()]] : []
  }))
}

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

export function markdownToHtml(markdown) {
  const lines = markdown.trim().split(/\r?\n/)
  const html = []
  let paragraph = []
  let list = false
  const flushParagraph = () => {
    if (paragraph.length) html.push(`<p>${paragraph.join(' ')}</p>`)
    paragraph = []
  }
  const closeList = () => {
    if (list) { html.push('</ul>'); list = false }
  }
  for (const line of lines) {
    if (!line.trim()) { flushParagraph(); closeList(); continue }
    const heading = line.match(/^(#{1,3})\s+(.+)$/)
    const item = line.match(/^[-*]\s+(.+)$/)
    if (heading) { flushParagraph(); closeList(); html.push(`<h${heading[1].length}>${escapeHtml(heading[2])}</h${heading[1].length}>`); continue }
    if (item) { flushParagraph(); if (!list) { html.push('<ul>'); list = true } html.push(`<li>${escapeHtml(item[1])}</li>`); continue }
    closeList()
    paragraph.push(escapeHtml(line.trim()))
  }
  flushParagraph(); closeList()
  return html.join('')
}

export function loadArticles() {
  if (!fs.existsSync(contentDir)) return []
  return fs.readdirSync(contentDir, { withFileTypes: true })
    .filter(({ name, isDirectory }) => isDirectory() && /^seo-\d{3}$/.test(name))
    .map(({ name: slug }) => {
      const dir = path.join(contentDir, slug)
      const values = metadata(path.join(dir, 'metadata.md'))
      const markdown = fs.readFileSync(path.join(dir, 'article.md'), 'utf8')
      const firstHeading = markdown.match(/^#\s+(.+)$/m)?.[1] ?? slug
      return {
        slug,
        title: values['SEOタイトル'] ?? values['SEOタイトル・H1'] ?? firstHeading,
        description: values['メタディスクリプション'] ?? firstHeading,
        body: markdownToHtml(markdown),
      }
    })
    .sort((a, b) => a.slug.localeCompare(b.slug, undefined, { numeric: true }))
}
