import { createRoot } from 'react-dom/client'

import Site, { pages } from './Site'
const page = location.pathname.split('/').filter(Boolean).pop() || ''
document.title = pages[page][0]
import { flushSync } from 'react-dom'
if (page) await import('./site.css')
else
  await import('/flow.css?url').then(({ default: href }) => {
    document.head.append(
      Object.assign(document.createElement('link'), {
        rel: 'stylesheet',
        href,
      }),
    )
  })
flushSync(() =>
  createRoot(document.getElementById('root')).render(<Site page={page} />),
)
if (!page) {
  document.head.append(Object.assign(document.createElement('link'), {
    rel: 'stylesheet', href: '/funnel.css',
  }))
  document.head.append(Object.assign(document.createElement('link'), {rel: 'stylesheet', href: '/story-flow.css'}))
  for (const file of ['flow.js', 'funnel.js', 'opening.js', 'story-flow.js']) {
    await new Promise((resolve, reject) => {
      const script = Object.assign(document.createElement('script'), { src: '/' + file })
      script.onload = resolve
      script.onerror = reject
      document.body.append(script)
    })
  }
}
