import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/mobile-enhancements.css'
import App from './App.jsx'

// Ensure root element has white background
const rootElement = document.getElementById('root');
if (rootElement) {
  rootElement.style.backgroundColor = '#ffffff';
  rootElement.style.width = '100%';
  rootElement.style.minHeight = '100vh';
}

// Ensure body has white background
document.body.style.backgroundColor = '#ffffff';

// Ensure html has white background
document.documentElement.style.backgroundColor = '#ffffff';

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
