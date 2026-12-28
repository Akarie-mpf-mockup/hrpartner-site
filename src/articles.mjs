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

function markdownBlocks(markdown) {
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
  return html
}

export function markdownToHtml(markdown) {
  return markdownBlocks(markdown).join('')
}

function articleSections(markdown) {
  const blocks = markdownBlocks(markdown)
  const introduction = blocks.findIndex((block) => block.startsWith('<p>')) + 1
  const halfway = blocks.length / 2
  const headings = blocks.flatMap((block, index) =>
    index >= introduction && block.startsWith('<h2>') ? [index] : [])
  const middle = headings.reduce((nearest, index) =>
    Math.abs(index - halfway) <= Math.abs(nearest - halfway) ? index : nearest,
  headings[0] ?? Math.max(introduction, Math.floor(halfway)))
  return [blocks.slice(0, introduction), blocks.slice(introduction, middle), blocks.slice(middle)]
    .map((section) => section.join(''))
}

export function loadArticles() {
  const published = JSON.parse(fs.readFileSync('src/published-articles.json', 'utf8'))
  if (!fs.existsSync(contentDir)) return published
  const scheduled = fs.readdirSync(contentDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^seo-\d{3}$/.test(entry.name))
    .map(({ name: slug }) => {
      const dir = path.join(contentDir, slug)
      const values = metadata(path.join(dir, 'metadata.md'))
      const markdown = fs.readFileSync(path.join(dir, 'article.md'), 'utf8')
      const firstHeading = markdown.match(/^#\s+(.+)$/m)?.[1] ?? slug
      return {
        slug,
        title: values['SEOタイトル'] ?? values['SEOタイトル・H1'] ?? firstHeading,
        description: values['メタディスクリプション'] ?? firstHeading,
        sections: articleSections(markdown),
      }
    })
  return [...new Map([...published, ...scheduled].map(article => [article.slug, article])).values()]
    .sort((a, b) => a.slug.localeCompare(b.slug, undefined, { numeric: true }))
}
