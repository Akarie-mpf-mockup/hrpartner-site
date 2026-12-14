import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { assignNewArticles, promoteDueArticles } from '../scripts/scheduled-articles.mjs'

function article(root, slug, complete = true) {
  const dir = path.join(root, slug)
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(path.join(dir, 'article.md'), `# ${slug}\n`)
  if (complete) fs.writeFileSync(path.join(dir, 'metadata.md'), `- SEOタイトル：${slug}\n- メタディスクリプション：${slug}\n`)
}

function manifest(root, articles) {
  fs.writeFileSync(path.join(root, '_schedule.json'), JSON.stringify({ version: 1, timezone: 'Asia/Tokyo', articles }))
}

test('only complete new articles are assigned two per JST day and assignments persist', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'hrpartner-scheduled-'))
  const source = path.join(root, 'drafts')
  const content = path.join(root, 'content', 'column')
  fs.mkdirSync(source, { recursive: true })
  article(source, 'seo-001')
  article(source, 'seo-002')
  article(source, 'seo-003', false)
  manifest(source, [])
  assert.deepEqual(assignNewArticles({ sourceDir: source, contentDir: content, now: new Date('2027-01-01T10:00:00+09:00') }), [
    { slug: 'seo-001', publishAt: '2027-01-02T09:00:00+09:00' },
    { slug: 'seo-002', publishAt: '2027-01-02T09:00:00+09:00' },
  ])
  assert.deepEqual(assignNewArticles({ sourceDir: source, contentDir: content, now: new Date('2027-01-02T10:00:00+09:00') }), [])
  assert.deepEqual(promoteDueArticles({ sourceDir: source, contentDir: content, now: new Date('2027-01-02T09:00:00+09:00') }), ['seo-001', 'seo-002'])
  assert.deepEqual(promoteDueArticles({ sourceDir: source, contentDir: content, now: new Date('2027-01-02T09:00:00+09:00') }), [])
  assert.equal(fs.existsSync(path.join(content, 'seo-003')), false)
})

test('published content survives a later run and future articles remain absent', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'hrpartner-redeploy-'))
  const source = path.join(root, 'drafts')
  const content = path.join(root, 'content', 'column')
  fs.mkdirSync(source, { recursive: true })
  article(source, 'seo-001')
  article(source, 'seo-002')
  manifest(source, [
    { slug: 'seo-001', publishAt: '2027-01-01T09:00:00+09:00' },
    { slug: 'seo-002', publishAt: '2027-01-02T09:00:00+09:00' },
  ])
  fs.mkdirSync(path.join(content, 'seo-001'), { recursive: true })
  fs.copyFileSync(path.join(source, 'seo-001/article.md'), path.join(content, 'seo-001/article.md'))
  fs.copyFileSync(path.join(source, 'seo-001/metadata.md'), path.join(content, 'seo-001/metadata.md'))
  assert.deepEqual(assignNewArticles({ sourceDir: source, contentDir: content, now: new Date('2027-01-03T10:00:00+09:00') }), [])
  assert.deepEqual(promoteDueArticles({ sourceDir: source, contentDir: content, now: new Date('2027-01-03T10:00:00+09:00') }), ['seo-002'])
  assert.equal(fs.existsSync(path.join(content, 'seo-001/article.md')), true)
})
