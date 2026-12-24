import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { escutarInstalacao } from './ui/instalar'
import './index.css'

escutarInstalacao()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
