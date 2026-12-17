import './surface-composer.css'
import PreviewWorker from './evaluation.worker.js?worker&inline'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App previewWorker={PreviewWorker} />
  </StrictMode>,
)
