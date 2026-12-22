import { createRoot } from 'react-dom/client'
import { App } from './App'
import { splashIsOpen } from './startup'
import './styles.css'
import './chart-updates.css'
import './week.css'

const mount = () => createRoot(document.getElementById('root')!).render(<App />)
if (splashIsOpen()) requestAnimationFrame(() => requestAnimationFrame(mount))
else mount()
