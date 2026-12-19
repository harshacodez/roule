import './wdyr'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import App from './App.tsx'
import { AuthProvider } from './firebase/AuthProvider.tsx'
import './index.css'
import TurnstileGate from './components/TurnstileGate.tsx'

createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    {/* <PostHogProvider
      apiKey={import.meta.env.VITE_PUBLIC_POSTHOG_KEY}
      options={{
        api_host: import.meta.env.VITE_PUBLIC_POSTHOG_HOST,
        defaults: "2025-05-24",
        capture_exceptions: true, // This enables capturing exceptions using Error Tracking, set to false if you don't want this
        debug: import.meta.env.MODE === "development",
      }}
    > */}
    {/* </PostHogProvider> */}

    <TurnstileGate>
      <AuthProvider>
        <App />
      </AuthProvider>
    </TurnstileGate>
  </BrowserRouter>
)
