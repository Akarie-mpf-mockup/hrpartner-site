import { build } from 'vite'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { writeFileSync, mkdirSync, copyFileSync, unlinkSync } from 'node:fs'
import { buildPartner } from './build-partner.mjs'
await build({
  build: {
    ssr: 'src/Site.jsx',
    rollupOptions: { output: { entryFileNames: 'render.mjs' } },
  },
})
const { default: Site, pages, articles } = await import('../dist/render.mjs')
unlinkSync('dist/render.mjs')
copyFileSync('src/site.css', 'dist/site.css')
const assetVersion = file => createHash('sha256').update(readFileSync('dist/' + file)).digest('hex').slice(0, 12)
const host = 'https://hrpartner.robottte.com/'
const urls = []
for (const [page, [label, description]] of Object.entries(pages)) {
  const title = label + (page ? '｜HRパートナー' : '')
  const url = host + (page ? page + '/' : '')
  urls.push(url)
  const base = page ? '../'.repeat(page.split('/').length) : './'
  const body = renderToStaticMarkup(createElement(Site, { page }))
  mkdirSync('dist/' + page, { recursive: true })
  writeFileSync(
    'dist/' + page + '/index.html',
    `<!doctype html>
<html lang="ja"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="${base}favicon.svg">
<link rel="stylesheet" href="${base}${page ? 'site' : 'flow'}.css">
${
  page
    ? ''
    : `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@500;700;900&amp;family=Noto+Sans+JP:wght@400;500;700&amp;family=Inter+Tight:wght@500;700;800&amp;display=swap" rel="stylesheet">
<link rel="stylesheet" href="./funnel.css?v=${assetVersion('funnel.css')}">
<link rel="stylesheet" href="./story-flow.css?v=${assetVersion('story-flow.css')}">
<script defer src="./flow.js?v=${assetVersion('flow.js')}"></script>
<script defer src="./funnel.js?v=${assetVersion('funnel.js')}"></script>
<script defer src="./opening.js?v=${assetVersion('opening.js')}"></script>
<script defer src="./story-flow.js?v=${assetVersion('story-flow.js')}"></script>`
}
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="ja_JP">
<meta property="og:type" content="website">
<script>
if(location.hostname==='hrpartner.robottte.com'){
 const tag=document.createElement('script')
 tag.src='https://www.googletagmanager.com/gtag/js?id=G-PCHQ5ZM08P'
 document.head.append(tag)
 window.dataLayer=window.dataLayer||[]
 function gtag(){window.dataLayer.push(arguments)}
 gtag('js',new Date())
 gtag('config','G-PCHQ5ZM08P')
 document.addEventListener('click', event => {
   const link = event.target.closest('a')
   if (!link) return
   if (link.hostname === 'hrchat.robottte.com') gtag('event','product_site_click',{service:'hr-chat'})
   if (link.pathname === '/request/') gtag('event','material_click',{service:new URL(link.href).searchParams.get('services')})
 })
}
</script>
</head><body>${body}</body></html>`,
  )
}
writeFileSync(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((url) => `<url><loc>${url}</loc></url>`).join('\n')}
</urlset>`,
)
buildPartner({ pages, articles })
