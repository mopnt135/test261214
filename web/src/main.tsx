import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import './index.css'
import App from './App.tsx'
import { isDemoFrame, registerServiceWorker } from './install'

// 체험용 HTML 파일은 휴대폰 바탕화면(#/demo)부터 시작해요.
if (import.meta.env.VITE_START_DEMO === '1' && !isDemoFrame && (location.hash === '' || location.hash === '#/')) {
  location.hash = '#/demo'
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

registerServiceWorker()
