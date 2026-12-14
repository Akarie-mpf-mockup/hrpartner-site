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
if (!page)
  document.body.append(
    Object.assign(document.createElement('script'), { src: '/flow.js' }),
  )
