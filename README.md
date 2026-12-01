# Money Tracker

Money Tracker is a local-first Angular personal finance app. Your profile and financial records are saved in this browser using `localStorage`; no backend, SQL database, email/password login, or cloud account is required.

## Run locally

```powershell
npm install
npm start
```

Open `http://localhost:4200`. On first use, enter the account holder's name to create a local profile. Financial data remains in this browser and is not synced to other devices.

## Build for production

```powershell
npm run build
```

Netlify deployment uses the Angular production build and the SPA fallback in `netlify.toml`. No backend environment variables are needed.

## Local data and privacy

- The local profile is stored under `mt-local-profile`; the local session is stored under `mt-local-session`.
- Finance records are stored in `mt-local-demo-data`. Existing `mt-ng` data is read as a fallback and is left untouched.
- The optional dashboard example preview is temporary UI-only data and is never saved.
- This is not secure authentication: anyone with access to this browser profile can open and view the local records. There is no password, cloud backup, or cross-device sync.
- Clearing this site's browser data can erase the local profile and financial records.
