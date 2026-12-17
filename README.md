# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Backend and Render configuration

The Express API is in `backend/` and connects to the existing MongoDB Atlas database `bizmitra`.
Run it locally from that directory with `npm install` followed by `npm start`. Configure
`MONGODB_URI` (or the legacy `MONGO_URI`), `JWT_SECRET` (at least 32 random bytes),
`ADMIN_SETUP_SECRET`, and `ADMIN_RECOVERY_SECRET` in `backend/.env`; never commit that file.

For Render, create a backend Web Service with root directory `backend`, build command
`npm install`, and start command `npm start`. Set `PORT` through Render (the service defaults
to port 5000 locally), set `NODE_ENV=production`, and add all four backend secrets named
above. Set `FRONTEND_URL` to the deployed frontend origin. For a separate static frontend service, use
build command `npm install && npm run build`, publish directory `dist`, and set
`VITE_API_BASE_URL` to the backend's HTTPS origin at build time. Do not include a trailing
slash or `/api` in that value.

Generate a private recovery secret locally with
`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. Add the output as
`ADMIN_RECOVERY_SECRET` in the Render backend service's **Environment** settings, then save
and redeploy. Keep it only in Render's backend environment settings (and, for local use, the
ignored `backend/.env`); never put the value in GitHub, frontend variables, source code, or
support logs. Recovery updates the existing admin and invalidates all current admin sessions.

The API health check is `GET /api/health`; it reports the selected database and returns
HTTP 503 if MongoDB is disconnected. Existing Atlas admin accounts are not recreated or
changed by deployment.
