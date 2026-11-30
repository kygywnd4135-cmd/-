import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import '@fontsource/jaro/400.css'
import '@fontsource/holtwood-one-sc/400.css'
import './styles/tokens.css'
import './styles/base.css'

import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
