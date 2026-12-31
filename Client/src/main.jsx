import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { ClerkProvider } from '@clerk/react'

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ClerkProvider
      publishableKey={PUBLISHABLE_KEY}
      clerkJSUrl="https://cdn.jsdelivr.net/npm/@clerk/clerk-js@latest/dist/clerk.browser.js"
      afterSignOutUrl="/"
      allowedRedirectOrigins={['https://tcetesummit27.in', 'https://www.tcetesummit27.in']}
      localization={{
        signIn: {
          start: {
            subtitle: 'TCET students: Continue with Google using your @tcetmumbai.in G-Suite ID for a free pass.',
          },
        },
        signUp: {
          start: {
            subtitle: 'TCET students: Continue with Google using your @tcetmumbai.in G-Suite ID for a free pass.',
          },
        },
      }}
      appearance={{
        elements: {
          headerSubtitle: {
            backgroundColor: '#FEF3C7',
            color: '#92400E',
            border: '1px solid #F59E0B',
            borderRadius: '0.5rem',
            padding: '0.5rem 0.75rem',
            marginTop: '0.5rem',
            fontWeight: 600,
          },
        },
      }}
    >
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ClerkProvider>
  </StrictMode>,
)






