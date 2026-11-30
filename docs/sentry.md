# Sentry

The frontend reports to the `educonnect-frontend` project in the `educonnect`
organization (`educonnect-m9`).

## Configuration

Set these in `.env` locally and in the frontend host (Vercel/Cloudflare) for
production:

```bash
VITE_SENTRY_DSN=                          # project DSN
VITE_SENTRY_ENVIRONMENT=production        # or development / staging
VITE_SENTRY_RELEASE=                      # deploy commit SHA/tag
VITE_SENTRY_TRACES_SAMPLE_RATE=0.1        # 1.0 locally
VITE_SENTRY_REPLAYS_SESSION_SAMPLE_RATE=0.1
```

`src/instrument.js` is imported first in `src/main.jsx`. The DSN is optional:
when it is empty the SDK is not initialized and local runs send nothing.

### What is enabled

- Errors, including React 19 `onUncaughtError`, `onCaughtError` and
  `onRecoverableError` handlers
- React Router v7 navigation tracing
- Session Replay with **all text, inputs and media masked/blocked**
- Logs (`enableLogs: true`)
- Browser tracing at the configured sample rate
- Replay sampling: 10% of sessions, 100% of sessions with an error
- Default PII disabled; user info collection disabled

## Source maps

`vite.config.js` adds the Sentry Vite plugin when `SENTRY_AUTH_TOKEN` is set at
build time:

- it uploads source maps to the `educonnect-frontend` release
- source maps are generated as `hidden` and deleted after upload, so they are
  not served publicly

Create an Organization Token in Sentry with `Project: Read & Write` and
`Release: Admin`, then set `SENTRY_AUTH_TOKEN` in the build environment. Never
commit it and never prefix it with `VITE_`.

## Verify on staging

The verification trigger is env-gated. For a staging build:

```bash
VITE_SENTRY_ENVIRONMENT=staging
VITE_SENTRY_TEST_ERRORS=true
```

Rebuild/deploy, then load:

```text
https://<staging-frontend>/?sentry-test-error=1
```

The event appears with `environment: staging`. Unset `VITE_SENTRY_TEST_ERRORS`
and rebuild when done. The trigger is inactive when
`VITE_SENTRY_ENVIRONMENT=production`.

Check it with:

```bash
sentry issue list educonnect-m9/educonnect-frontend --query "Sentry test error" --period 1h
```

## Production

1. Add the `VITE_SENTRY_*` variables to the frontend host.
2. Set `SENTRY_AUTH_TOKEN` in the build environment for source maps.
3. Set `VITE_SENTRY_RELEASE` to the deployed commit.
4. Keep the production trace/replay rates low unless the team agrees otherwise.
