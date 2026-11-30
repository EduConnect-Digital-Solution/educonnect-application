import './instrument'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import * as Sentry from '@sentry/react'
import './index.css'
import {BrowserRouter} from "react-router-dom";
import App from './App.jsx'

const sentryTestEnabled =
    import.meta.env.VITE_SENTRY_TEST_ERRORS === 'true' &&
    Boolean(import.meta.env.VITE_SENTRY_ENVIRONMENT) &&
    import.meta.env.VITE_SENTRY_ENVIRONMENT !== 'production'

if (sentryTestEnabled && new URLSearchParams(window.location.search).has('sentry-test-error')) {
    setTimeout(() => { throw new Error(`Sentry test error ${Date.now()}`) }, 1500)
}

const root = createRoot(document.getElementById('root'), {
    onUncaughtError: Sentry.reactErrorHandler(),
    onCaughtError: Sentry.reactErrorHandler(),
    onRecoverableError: Sentry.reactErrorHandler(),
})

root.render(
    <StrictMode>
        <BrowserRouter>
            <App/>
        </BrowserRouter>
    </StrictMode>
)
