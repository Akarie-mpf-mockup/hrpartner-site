import { createRoot } from 'react-dom/client'
import './site.css'
import Site, { pages } from './Site'
const page = location.pathname.split('/').filter(Boolean).pop() || ''
document.title = pages[page][0]
createRoot(document.getElementById('root')).render(<Site page={page} />)
