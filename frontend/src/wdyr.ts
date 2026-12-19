import React from 'react'
import whyDidYouRender from '@welldone-software/why-did-you-render'

// React dev-only instrumentation to detect avoidable re-renders.
// IMPORTANT: do not enable in production.
if (import.meta.env.DEV) {
  // Synchronous initialization so patches happen before the app renders.
  whyDidYouRender(React, {
    trackAllPureComponents: true,
    logOwnerReasons: true,
    logOnDifferentValues: true,
  })
}

